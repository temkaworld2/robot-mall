import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import * as cheerio from "cheerio";

const SOURCE_ORIGIN = "https://mamibot.mn";
const ROOT = process.cwd();
const DATA_FILE = path.join(ROOT, "src", "data", "mamibot-products.json");
const REPORT_FILE = path.join(ROOT, "reports", "mamibot-import-report.md");
const REPORT_JSON_FILE = path.join(ROOT, "reports", "mamibot-import-report.json");
const IMAGE_ROOT = path.join(ROOT, "public", "products", "mamibot");
const REQUEST_DELAY_MS = Number(process.env.MAMIBOT_SYNC_DELAY_MS ?? 175);
const CONCURRENCY = Math.max(1, Math.min(6, Number(process.env.MAMIBOT_SYNC_CONCURRENCY ?? 3)));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const money = (value) => (value === null || value === undefined || value === "" ? null : Number(value));
const clean = (value) => (typeof value === "string" ? value.trim() : value);
const slugify = (value) =>
  value
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 72) || "product";

async function fetchWithRetry(url, options = {}, attempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          "user-agent": "ROBOT-MALL-Catalog-Sync/1.0 (+https://escalator-cleaning.vercel.app)",
          accept: "text/html,application/xhtml+xml,application/json,image/avif,image/webp,image/png,image/jpeg,*/*",
          ...options.headers,
        },
        signal: AbortSignal.timeout(45_000),
      });
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await sleep(attempt * 650);
    }
  }
  throw lastError;
}

function decodeFlightChunks(html) {
  const $ = cheerio.load(html);
  const chunks = [];
  $("script").each((_, element) => {
    const source = $(element).html() ?? "";
    const match = source.match(/self\.__next_f\.push\(\[1,("[\s\S]*")\]\)$/);
    if (!match) return;
    try {
      chunks.push(JSON.parse(match[1]));
    } catch {
      // Ignore unrelated or partial runtime chunks.
    }
  });
  return chunks;
}

function extractCategoryTree(html) {
  const categories = {};
  for (const chunk of decodeFlightChunks(html)) {
    const pattern = /\{"id":(\d+),"name":("(?:\\.|[^"\\])*")\s*,"uid":(?:null|"(?:\\.|[^"\\])*")[\s\S]{0,240}?"parent_id":(null|\d+)/g;
    for (const match of chunk.matchAll(pattern)) {
      const id = match[1];
      categories[id] = {
        id,
        name: JSON.parse(match[2]),
        parentId: match[3] === "null" ? null : match[3],
      };
    }
  }
  return categories;
}

function parseBalancedObject(source, start) {
  let depth = 0;
  let quoted = false;
  let escaped = false;
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (quoted) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === '"') quoted = false;
      continue;
    }
    if (character === '"') quoted = true;
    else if (character === "{") depth += 1;
    else if (character === "}" && --depth === 0) return source.slice(start, index + 1);
  }
  throw new Error("Structured product object was incomplete");
}

function flightTextReference(chunks, reference) {
  if (typeof reference !== "string" || !reference.startsWith("$")) return null;
  const id = reference.slice(1);
  for (let index = 0; index < chunks.length - 1; index += 1) {
    const marker = new RegExp(`(?:^|\\n)${id}:T[0-9a-f]+,\\s*$`, "i");
    if (marker.test(chunks[index])) return chunks[index + 1];
  }
  return null;
}

function extractStructuredProduct(html, sourceUrl) {
  const chunks = decodeFlightChunks(html);
  const sourceId = Number(new URL(sourceUrl).pathname.split("/").filter(Boolean).at(-1));
  const productChunk = chunks.find((chunk) => chunk.includes(`\"product\":{\"id\":${sourceId}`));
  if (!productChunk) throw new Error("Structured product payload not found");
  const productKey = productChunk.indexOf('"product":');
  const objectStart = productChunk.indexOf("{", productKey);
  const product = JSON.parse(parseBalancedObject(productChunk, objectStart));
  const descriptionHtml = flightTextReference(chunks, product.description) ?? "";
  const imagesPayload = flightTextReference(chunks, product.images);
  let sourceImages = [];
  if (imagesPayload) {
    try {
      sourceImages = JSON.parse(imagesPayload).map((image) => image.url).filter(Boolean);
    } catch {
      sourceImages = [];
    }
  }
  const $ = cheerio.load(html);
  const ogImage = $("meta[property='og:image']").attr("content");
  if (!sourceImages.length && ogImage) sourceImages.push(ogImage);
  return { product, descriptionHtml, sourceImages: [...new Set(sourceImages)] };
}

function discoverListing(html) {
  const $ = cheerio.load(html);
  const products = new Map();
  $("a[href]").each((_, element) => {
    const href = $(element).attr("href") ?? "";
    if (!/^\/products\/\d+\/\d+$/.test(href)) return;
    const url = new URL(href, SOURCE_ORIGIN).href;
    const [categoryId, sourceId] = href.split("/").slice(-2);
    const card = $(element).closest(".w-full");
    const cardText = card.text().replace(/\s+/g, " ").trim();
    const previous = products.get(sourceId);
    products.set(sourceId, {
      sourceId,
      sourceCategoryId: categoryId,
      sourceUrl: url,
      bestseller: previous?.bestseller || /Эрэлттэй|Бестселлер/i.test(cardText),
    });
  });
  const categories = extractCategoryTree(html);
  const pages = $("a[href*='page=']")
    .map((_, element) => Number(new URL($(element).attr("href"), SOURCE_ORIGIN).searchParams.get("page")))
    .get()
    .filter(Number.isFinite);
  return { products: [...products.values()], categories, maxPage: Math.max(1, ...pages) };
}

async function downloadImage(url, product, index, kind = "gallery") {
  const parsed = new URL(url);
  const extension = path.extname(parsed.pathname).toLowerCase() || ".jpg";
  const safeExtension = /^\.(avif|webp|png|jpe?g|gif)$/i.test(extension) ? extension : ".jpg";
  const directory = path.join(IMAGE_ROOT, String(product.sourceId));
  const filename = `${slugify(product.name)}-${product.sourceId}-${kind}-${String(index + 1).padStart(2, "0")}${safeExtension}`;
  const absolutePath = path.join(directory, filename);
  const publicPath = `/products/mamibot/${product.sourceId}/${filename}`;
  await mkdir(directory, { recursive: true });
  try {
    const existing = await stat(absolutePath);
    if (existing.size > 0) return { sourceUrl: url, localPath: publicPath, status: "existing" };
  } catch {
    // Download below.
  }
  const response = await fetchWithRetry(url, {}, 3);
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) throw new Error(`Unexpected image content type: ${contentType || "unknown"}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length) throw new Error("Empty image response");
  await writeFile(absolutePath, bytes);
  return { sourceUrl: url, localPath: publicPath, status: "downloaded", bytes: bytes.length };
}

function descriptionImageUrls(descriptionHtml) {
  if (!descriptionHtml) return [];
  const $ = cheerio.load(descriptionHtml, null, false);
  return [...new Set($("img[src]").map((_, image) => $(image).attr("src")).get().filter((url) => /^https?:\/\//i.test(url)))];
}

function rewriteDescriptionImages(descriptionHtml, replacements, fallbackAlt) {
  if (!descriptionHtml || !replacements.size) return descriptionHtml;
  const $ = cheerio.load(descriptionHtml, null, false);
  $("script,style,iframe,object,embed").remove();
  $("*").each((_, element) => {
    for (const attribute of Object.keys(element.attribs ?? {})) {
      if (/^on/i.test(attribute)) $(element).removeAttr(attribute);
    }
  });
  $("img[src]").each((_, image) => {
    const source = $(image).attr("src");
    if (source && replacements.has(source)) $(image).attr("src", replacements.get(source));
    $(image).removeAttr("style").removeAttr("srcset").removeAttr("sizes");
    if (!$(image).attr("alt")) $(image).attr("alt", fallbackAlt);
  });
  return $.html();
}

async function mapPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, run));
  return results;
}

function discountPercent(originalPrice, currentPrice) {
  if (!originalPrice || !currentPrice || currentPrice >= originalPrice) return null;
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
}

function isoTimestamp(value) {
  if (!value) return null;
  const timestamp = new Date(value);
  return Number.isNaN(timestamp.getTime()) ? null : timestamp.toISOString();
}

async function loadPrevious() {
  try {
    return JSON.parse(await readFile(DATA_FILE, "utf8"));
  } catch {
    return [];
  }
}

async function main() {
  const startedAt = new Date().toISOString();
  await mkdir(path.dirname(DATA_FILE), { recursive: true });
  await mkdir(path.dirname(REPORT_FILE), { recursive: true });
  await mkdir(IMAGE_ROOT, { recursive: true });

  const firstHtml = await (await fetchWithRetry(`${SOURCE_ORIGIN}/products?page=1`)).text();
  const firstListing = discoverListing(firstHtml);
  const discovered = new Map(firstListing.products.map((product) => [product.sourceId, product]));
  const categories = { ...firstListing.categories };
  for (let page = 2; page <= firstListing.maxPage; page += 1) {
    await sleep(REQUEST_DELAY_MS);
    const html = await (await fetchWithRetry(`${SOURCE_ORIGIN}/products?page=${page}`)).text();
    const listing = discoverListing(html);
    Object.assign(categories, listing.categories);
    listing.products.forEach((product) => discovered.set(product.sourceId, { ...discovered.get(product.sourceId), ...product }));
  }

  const previous = await loadPrevious();
  const previousById = new Map(previous.map((product) => [String(product.sourceId), product]));
  const failures = [];
  const imageFailures = [];
  const changes = [];
  let downloadedImages = 0;
  let reusedImages = 0;

  const imported = (
    await mapPool([...discovered.values()], CONCURRENCY, async (listingProduct, index) => {
      if (index) await sleep(REQUEST_DELAY_MS);
      try {
        const html = await (await fetchWithRetry(listingProduct.sourceUrl)).text();
        const { product, descriptionHtml, sourceImages } = extractStructuredProduct(html, listingProduct.sourceUrl);
        const originalPrice = money(product.price);
        const salePrice = money(product.sale_price);
        const currentPrice = salePrice && salePrice > 0 ? salePrice : originalPrice;
        const currentDiscountPercent = discountPercent(originalPrice, currentPrice);
        const previousProduct = previousById.get(String(product.id));
        const previousHadDiscount = Boolean(previousProduct?.discountPercent && previousProduct?.originalPrice > previousProduct?.currentPrice);
        const sourceDiscountStartedAt = isoTimestamp(product.sale_start_at ?? product.sale_start_date ?? product.discount_start_at ?? product.discount_started_at);
        const sourceDiscountEndsAt = isoTimestamp(product.sale_end_at ?? product.sale_end_date ?? product.discount_end_at ?? product.discount_expires_at);
        const discountStartedAt = currentDiscountPercent
          ? sourceDiscountStartedAt ?? (previousHadDiscount ? previousProduct.discountStartedAt ?? previousProduct.sourceUpdatedAt ?? previousProduct.lastSyncedAt : startedAt)
          : null;
        const discountEndsAt = currentDiscountPercent ? sourceDiscountEndsAt : null;
        const normalized = {
          source: "mamibot.mn",
          sourceId: String(product.id),
          sourceUrl: listingProduct.sourceUrl,
          sourceCategoryId: String(product.category_id ?? listingProduct.sourceCategoryId ?? ""),
          name: clean(product.name),
          shortDescription: clean(product.short_description) || "",
          descriptionHtml: descriptionHtml || "",
          currentPrice,
          originalPrice: currentPrice !== originalPrice ? originalPrice : null,
          currency: "MNT",
          discountPercent: currentDiscountPercent,
          discountStartedAt,
          discountEndsAt,
          brand: clean(product.brand?.name) || "",
          category: categories[String(product.category_id)]?.name || "",
          categoryParentId: categories[String(product.category_id)]?.parentId || null,
          categoryIds: (product.category_ids ?? []).map(String),
          modelNumber: clean(product.sku) || "",
          status: clean(product.status) || "",
          stock: product.has_inventory ? Number(product.stock ?? 0) : null,
          inStock: product.has_inventory ? Number(product.stock ?? 0) > 0 : null,
          preorder: /урьдчилсан захиалга|pre[ -]?order/i.test(`${product.name ?? ""} ${product.short_description ?? ""}`),
          featured: Boolean(product.featured),
          bestseller: Boolean(listingProduct.bestseller),
          productType: product.product_type ?? "",
          variations: product.variants ?? [],
          options: typeof product.options === "string" ? JSON.parse(product.options || "[]") : product.options ?? [],
          specifications: product.specs ?? [],
          attributes: product.attributes ?? [],
          videoUrl: product.product_video_url || product.video_url || "",
          sourceImages,
          images: [],
          sourceCreatedAt: product.created_at ?? null,
          sourceUpdatedAt: product.updated_at ?? null,
          lastSyncedAt: startedAt,
          contentHash: "",
        };
        const localizedImageUrls = new Map();
        for (let imageIndex = 0; imageIndex < sourceImages.length; imageIndex += 1) {
          try {
            const image = await downloadImage(sourceImages[imageIndex], normalized, imageIndex, "gallery");
            normalized.images.push(image.localPath);
            localizedImageUrls.set(sourceImages[imageIndex], image.localPath);
            if (image.status === "downloaded") downloadedImages += 1;
            else reusedImages += 1;
          } catch (error) {
            normalized.images.push(sourceImages[imageIndex]);
            imageFailures.push({ sourceId: normalized.sourceId, url: sourceImages[imageIndex], error: String(error.message ?? error) });
          }
        }
        const contentImages = descriptionImageUrls(normalized.descriptionHtml);
        normalized.sourceContentImages = contentImages;
        for (let imageIndex = 0; imageIndex < contentImages.length; imageIndex += 1) {
          const url = contentImages[imageIndex];
          if (localizedImageUrls.has(url)) continue;
          try {
            const image = await downloadImage(url, normalized, imageIndex, "content");
            localizedImageUrls.set(url, image.localPath);
            if (image.status === "downloaded") downloadedImages += 1;
            else reusedImages += 1;
          } catch (error) {
            imageFailures.push({ sourceId: normalized.sourceId, url, error: String(error.message ?? error) });
          }
        }
        normalized.descriptionHtml = rewriteDescriptionImages(normalized.descriptionHtml, localizedImageUrls, normalized.name);
        for (let variantIndex = 0; variantIndex < normalized.variations.length; variantIndex += 1) {
          const variant = normalized.variations[variantIndex];
          const variantUrls = [...new Set([variant.image, ...(Array.isArray(variant.images) ? variant.images : [])].filter((url) => typeof url === "string" && /^https?:\/\//i.test(url)))];
          const localVariantUrls = [];
          for (let imageIndex = 0; imageIndex < variantUrls.length; imageIndex += 1) {
            const url = variantUrls[imageIndex];
            try {
              const image = await downloadImage(url, normalized, variantIndex * 10 + imageIndex, "variant");
              localVariantUrls.push(image.localPath);
              if (image.status === "downloaded") downloadedImages += 1;
              else reusedImages += 1;
            } catch (error) {
              localVariantUrls.push(url);
              imageFailures.push({ sourceId: normalized.sourceId, url, error: String(error.message ?? error) });
            }
          }
          if (localVariantUrls.length) {
            variant.sourceImage = variant.image || null;
            variant.image = localVariantUrls[0];
            variant.images = localVariantUrls;
          }
        }
        normalized.contentHash = createHash("sha256")
          .update(JSON.stringify({ ...normalized, lastSyncedAt: undefined, contentHash: undefined }))
          .digest("hex");
        const old = previousById.get(normalized.sourceId);
        changes.push({ sourceId: normalized.sourceId, name: normalized.name, change: !old ? "added" : old.contentHash === normalized.contentHash ? "unchanged" : "updated" });
        return normalized;
      } catch (error) {
        failures.push({ ...listingProduct, error: String(error.message ?? error) });
        return null;
      }
    })
  ).filter(Boolean);

  const importedIds = new Set(imported.map((product) => product.sourceId));
  const retained = previous.filter((product) => !importedIds.has(String(product.sourceId)) && !discovered.has(String(product.sourceId)));
  const finalProducts = [...imported, ...retained].sort((a, b) => Number(b.sourceId) - Number(a.sourceId));
  await writeFile(DATA_FILE, `${JSON.stringify(finalProducts, null, 2)}\n`, "utf8");

  const report = {
    source: `${SOURCE_ORIGIN}/products`,
    startedAt,
    completedAt: new Date().toISOString(),
    pagesDiscovered: firstListing.maxPage,
    productsDiscovered: discovered.size,
    productsImported: imported.length,
    productsRetainedFromPreviousSync: retained.length,
    productsFailed: failures.length,
    imagesDownloaded: downloadedImages,
    imagesReused: reusedImages,
    imageFailures: imageFailures.length,
    changes: {
      added: changes.filter((change) => change.change === "added").length,
      updated: changes.filter((change) => change.change === "updated").length,
      unchanged: changes.filter((change) => change.change === "unchanged").length,
    },
    categories,
    failures,
    imageFailureDetails: imageFailures,
    changeLog: changes,
    products: imported.map((product) => ({
      sourceId: product.sourceId,
      name: product.name,
      sourceUrl: product.sourceUrl,
      category: product.category,
      brand: product.brand,
      currentPrice: product.currentPrice,
      originalPrice: product.originalPrice,
      discountPercent: product.discountPercent,
      discountStartedAt: product.discountStartedAt,
      discountEndsAt: product.discountEndsAt,
      stock: product.stock,
      galleryImages: product.images.length,
      contentImages: product.sourceContentImages.length,
      variations: product.variations.length,
    })),
  };
  await writeFile(REPORT_JSON_FILE, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  const inventory = report.products.map((product) => `| ${product.sourceId} | [${product.name.replaceAll("|", "\\|")}](${product.sourceUrl}) | ${product.brand || "—"} | ${product.category || "—"} | ${product.currentPrice ?? "—"} | ${product.originalPrice ?? "—"} | ${product.galleryImages + product.contentImages} |`).join("\n");
  const markdown = `# Mamibot.mn Product Migration Report\n\n- Source: ${report.source}\n- Started: ${report.startedAt}\n- Completed: ${report.completedAt}\n- Listing pages: ${report.pagesDiscovered}\n- Products discovered: ${report.productsDiscovered}\n- Products imported: ${report.productsImported}\n- Products failed: ${report.productsFailed}\n- Products retained from an earlier sync: ${report.productsRetainedFromPreviousSync}\n- Images downloaded this sync: ${report.imagesDownloaded}\n- Images reused from persistent storage: ${report.imagesReused}\n- Image failures: ${report.imageFailures}\n- Added / updated / unchanged: ${report.changes.added} / ${report.changes.updated} / ${report.changes.unchanged}\n\n## Product failures\n\n${failures.length ? failures.map((failure) => `- ${failure.sourceUrl}: ${failure.error}`).join("\n") : "None."}\n\n## Image failures\n\n${imageFailures.length ? imageFailures.map((failure) => `- ${failure.sourceId} — ${failure.url}: ${failure.error}`).join("\n") : "None."}\n\n## Imported product inventory\n\n| Source ID | Product and source URL | Brand | Category | Current MNT | Original MNT | Images |\n| --- | --- | --- | --- | ---: | ---: | ---: |\n${inventory}\n`;
  await writeFile(REPORT_FILE, markdown, "utf8");
  console.log(JSON.stringify(report, null, 2));
  if (failures.length) process.exitCode = 2;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
