"use client";

import { useState } from "react";
import { useAtom, useSetAtom } from "jotai";
import { useLocale } from "next-intl";
import { Check, ExternalLink, Minus, Plus, ShoppingCart, Truck } from "lucide-react";
import { useProductDetail } from "@/hooks/queries";
import { cartDrawerOpenAtom, cartItemsAtom } from "@/store/cart.store";
import { formatPrice } from "@/lib/utils";
import Image from "@/components/common/Image";
import { Link } from "@/i18n/routing";
import { RelatedProductCard } from "@/components/product/RelatedProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";
import { getSiteCopy } from "@/lib/site-copy";
import type { CatalogProduct } from "@/lib/catalog-products";
import type { MamibotProduct } from "@/types/mamibot-product";
import type { Product } from "@/graphql/ecommerce/queries/product";

type ProductDetailProps = {
  productId: string;
  catalogProduct?: CatalogProduct;
  importedProduct?: MamibotProduct;
  relatedProducts?: CatalogProduct[];
};

type VariantOption = { title?: unknown; value?: unknown };
type FeatureSection = { heading: string; contentHtml: string; image?: string };
type SpecificationRow = { label: string; value: string };

function variantLabel(variant: Record<string, unknown>): string {
  const options = Array.isArray(variant.options) ? (variant.options as VariantOption[]) : [];
  const values = options
    .map((option) => [option.title, option.value].filter((value): value is string => typeof value === "string" && Boolean(value)).join(": "))
    .filter(Boolean);
  return values.join(" · ") || (typeof variant.name === "string" ? variant.name : "");
}

function decodeText(value: string): string {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanContentHtml(value: string): string {
  return value.replace(/<p[^>]*>\s*(?:<br\s*\/?>(?:\s|&nbsp;)*)+<\/p>/gi, "").trim();
}

function parseFeatureContent(html: string): { introHtml: string; sections: FeatureSection[]; extraImages: string[] } {
  if (!html) return { introHtml: "", sections: [], extraImages: [] };
  const images = [...html.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)].map((match) => match[1]);
  const withoutImages = html.replace(/<img[^>]*>/gi, "");
  const headings = [...withoutImages.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)];
  if (!headings.length) return { introHtml: cleanContentHtml(withoutImages), sections: [], extraImages: images };

  const firstHeadingIndex = headings[0].index ?? 0;
  const introHtml = cleanContentHtml(withoutImages.slice(0, firstHeadingIndex));
  const sections = headings.map((heading, index) => {
    const start = (heading.index ?? 0) + heading[0].length;
    const end = headings[index + 1]?.index ?? withoutImages.length;
    return {
      heading: decodeText(heading[1]),
      contentHtml: cleanContentHtml(withoutImages.slice(start, end)),
      image: images[index],
    };
  });
  return { introHtml, sections, extraImages: images.slice(sections.length) };
}

function getDisplayName(fullName: string, brand?: string, modelNumber?: string): { title: string; subtitle: string } {
  const normalized = fullName.replace(/®/g, "").replace(/\s+/g, " ").trim();
  if (/^Roomba\s+Max\s+775\b/i.test(normalized)) {
    return { title: "Roomba Max 775", subtitle: "Ухаалаг робот цэвэрлэгч + AutoWash™" };
  }

  if (modelNumber?.trim()) {
    const model = modelNumber.trim();
    const title = brand && !model.toLocaleLowerCase().includes(brand.toLocaleLowerCase()) ? `${brand} ${model}` : model;
    const subtitle = normalized.replace(new RegExp(model.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "").replace(/^[-–—,\s]+/, "").split(",")[0].trim();
    return { title, subtitle: subtitle === title ? "" : subtitle };
  }

  const firstSegment = normalized.split(",")[0].trim();
  if (firstSegment.length <= 68) {
    return { title: firstSegment, subtitle: normalized.slice(firstSegment.length).replace(/^,\s*/, "").split(",")[0].trim() };
  }
  const words = firstSegment.split(" ");
  let title = "";
  while (words.length && (title.split(" ").length < 6 || title.length < 30)) {
    const next = words.shift() ?? "";
    if (`${title} ${next}`.trim().length > 64 && title) break;
    title = `${title} ${next}`.trim();
  }
  return { title, subtitle: words.join(" ").trim() };
}

function getSpecificationRows(records: Record<string, unknown>[]): SpecificationRow[] {
  const labelKeys = ["label", "title", "name", "key"];
  const valueKeys = ["value", "text", "content", "description"];
  return records.flatMap((record) => {
    const label = labelKeys.map((key) => record[key]).find((value): value is string => typeof value === "string" && Boolean(value.trim()));
    const rawValue = valueKeys.map((key) => record[key]).find((value) => typeof value === "string" || typeof value === "number");
    return label && rawValue !== undefined ? [{ label, value: String(rawValue) }] : [];
  });
}

function getDeliveryNote(description: string): string {
  return description.match(/[^.!?]*(?:Хүргэлт|delivery)[^.!?]*[.!?]?/i)?.[0]?.trim() ?? "";
}

export default function ProductDetail({ productId, catalogProduct, importedProduct, relatedProducts = [] }: ProductDetailProps) {
  const locale = useLocale();
  const t = getSiteCopy(locale);
  const { product, loading } = useProductDetail(catalogProduct ? "" : productId);
  const displayedProduct: Product | undefined = catalogProduct ?? product ?? undefined;
  const images = importedProduct?.images.length ? importedProduct.images : displayedProduct?.attachment?.url ? [displayedProduct.attachment.url, ...(displayedProduct.attachmentMore ?? []).map((image) => image.url)] : [];
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("overview");
  const [, setCart] = useAtom(cartItemsAtom);
  const setCartDrawerOpen = useSetAtom(cartDrawerOpenAtom);

  if (loading && !catalogProduct) return <div className="container py-20">{t.common.loading}</div>;
  if (!displayedProduct) return <div className="container py-20">{t.common.productNotFound}</div>;

  const fullName = displayedProduct.name || "";
  const displayName = getDisplayName(fullName, importedProduct?.brand, importedProduct?.modelNumber);
  const description = importedProduct?.shortDescription || displayedProduct.description || t.common.productFallback;
  const content = parseFeatureContent(importedProduct?.descriptionHtml ?? "");
  const specifications = getSpecificationRows([...(importedProduct?.specifications ?? []), ...(importedProduct?.attributes ?? [])]);
  const preorderEligible = Boolean(importedProduct && (importedProduct.preorder || importedProduct.inStock === false || (importedProduct.stock !== null && importedProduct.stock <= 0)));
  const canAddToCart = importedProduct?.inStock !== false;
  const hasDiscount = Boolean(importedProduct?.discountPercent && importedProduct.originalPrice && displayedProduct.unitPrice && importedProduct.originalPrice > displayedProduct.unitPrice);
  const deliveryNote = getDeliveryNote(description);
  const hasDetails = Boolean(importedProduct?.descriptionHtml || importedProduct?.variations.length);
  const hasSpecifications = specifications.length > 0;

  const addToCart = () => {
    setCart((previous) => {
      const existing = previous.find((item) => item.productId === displayedProduct._id);
      return existing
        ? previous.map((item) => (item.productId === displayedProduct._id ? { ...item, count: item.count + quantity } : item))
        : [...previous, { productId: displayedProduct._id, productName: displayedProduct.name, unitPrice: displayedProduct.unitPrice || 0, count: quantity, productImgUrl: displayedProduct.attachment?.url }];
    });
    setCartDrawerOpen(true);
  };

  function scrollToSection(id: string) {
    setActiveTab(id);
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  const tabs = [
    { id: "overview", label: t.products.overview },
    ...(hasDetails ? [{ id: "details", label: t.products.details }] : []),
    ...(hasSpecifications ? [{ id: "specifications", label: t.products.specifications }] : []),
  ];

  return (
    <main className="product-detail-page bg-white text-[var(--product-text)]">
      <section className="container grid max-w-[90rem] gap-10 py-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(22rem,.9fr)] lg:gap-14 lg:py-16">
        <ProductGallery
          images={images}
          productName={fullName}
          labels={{ gallery: t.products.imageGallery, open: t.products.openImage, previous: t.products.previousImage, next: t.products.nextImage, close: t.products.closeViewer }}
        />

        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <p className="text-[13px] font-semibold uppercase tracking-[.14em] text-[var(--cta)]">{importedProduct?.brand || catalogProduct?.brand || "ROBOT MALL"}</p>
          <h1 className="mt-3 text-[1.55rem] font-semibold leading-[1.18] tracking-[-.035em] text-[var(--product-text)] sm:text-[1.75rem] lg:text-[2rem]" title={fullName}>{displayName.title}</h1>
          {displayName.subtitle ? <p className="mt-2 text-[15px] leading-6 text-[var(--product-muted)] sm:text-base">{displayName.subtitle}</p> : null}
          <p className="mt-5 text-[15px] leading-7 text-[var(--product-muted)]">{description}</p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {hasDiscount ? <span className="rounded-full bg-[var(--sale)] px-2.5 py-1 text-xs font-bold text-white">-{importedProduct?.discountPercent}%</span> : null}
            {importedProduct?.bestseller ? <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-[var(--cta)]">{t.products.bestseller}</span> : null}
            {importedProduct?.inStock !== null && importedProduct?.inStock !== undefined ? <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${importedProduct.inStock ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{importedProduct.preorder ? t.products.preorder : importedProduct.inStock ? t.products.inStock : t.products.outOfStock}</span> : null}
          </div>

          {displayedProduct.unitPrice ? (
            <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="text-[1.75rem] font-semibold tracking-[-.03em] text-[var(--product-text)] sm:text-[2rem]">{formatPrice(displayedProduct.unitPrice)}</p>
              {hasDiscount && importedProduct?.originalPrice ? <p className="text-base font-medium text-slate-400 line-through">{formatPrice(importedProduct.originalPrice)}</p> : null}
            </div>
          ) : null}

          {importedProduct?.variations.length ? (
            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-[.12em] text-slate-500">{t.products.productOptions}</p>
              <div className="mt-3 grid gap-2">
                {importedProduct.variations.map((variant, index) => (
                  <div key={String(variant.id ?? index)} className="rounded-xl bg-[var(--product-surface)] px-4 py-3 text-sm">
                    <span className="font-semibold">{variantLabel(variant)}</span>
                    {typeof variant.price === "number" ? <span className="ml-2 text-[var(--cta)]">{formatPrice(variant.price)}</span> : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {canAddToCart ? (
            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-[.12em] text-slate-500">{t.products.quantity}</p>
              <div className="mt-3 flex items-center rounded-xl bg-[var(--product-surface)] p-1 w-fit">
                <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} disabled={quantity <= 1} aria-label={t.products.decreaseQuantity} className="grid size-10 place-items-center rounded-lg text-slate-600 transition hover:bg-white hover:text-[var(--cta)] disabled:cursor-not-allowed disabled:opacity-35"><Minus aria-hidden="true" size={16} /></button>
                <output className="min-w-10 text-center text-sm font-semibold tabular-nums" aria-label={`${t.products.quantity}: ${quantity}`}>{quantity}</output>
                <button type="button" onClick={() => setQuantity((current) => Math.min(99, current + 1))} disabled={quantity >= 99} aria-label={t.products.increaseQuantity} className="grid size-10 place-items-center rounded-lg text-slate-600 transition hover:bg-white hover:text-[var(--cta)] disabled:cursor-not-allowed disabled:opacity-35"><Plus aria-hidden="true" size={16} /></button>
              </div>
            </div>
          ) : null}

          <div className={`mt-6 grid gap-3 ${canAddToCart && preorderEligible ? "sm:grid-cols-2" : ""}`}>
            {canAddToCart ? (
              <button type="button" onClick={addToCart} className="flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[var(--cta)] px-5 text-sm font-semibold text-white transition duration-200 hover:bg-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cta)]">
                <ShoppingCart aria-hidden="true" size={18} /> {t.common.addToCart}
              </button>
            ) : null}
            {preorderEligible ? (
              <Link href={{ pathname: "/preorder", query: { product: displayedProduct._id } }} className="flex min-h-13 w-full items-center justify-center rounded-xl border border-[var(--cta)] bg-white px-5 text-sm font-semibold text-[var(--cta)] transition hover:bg-sky-50">
                {t.products.preorder}
              </Link>
            ) : null}
          </div>

          {deliveryNote ? <div className="mt-5 flex items-start gap-3 rounded-xl bg-[var(--product-surface)] p-4 text-sm leading-6 text-[var(--product-muted)]"><Truck aria-hidden="true" className="mt-0.5 flex-none text-[var(--cta)]" size={19} /><div><p className="font-semibold text-[var(--product-text)]">{t.products.deliveryInfo}</p><p>{deliveryNote}</p></div></div> : null}

          <dl className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm">
            {importedProduct?.category ? <div className="flex justify-between gap-5"><dt className="text-[var(--product-muted)]">{t.products.category}</dt><dd className="text-right font-medium">{importedProduct.category}</dd></div> : null}
            {importedProduct?.modelNumber ? <div className="flex justify-between gap-5"><dt className="text-[var(--product-muted)]">{t.products.model}</dt><dd className="text-right font-medium">{importedProduct.modelNumber}</dd></div> : null}
          </dl>

          {importedProduct?.sourceUrl ? <a href={importedProduct.sourceUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-[var(--cta)]">{t.products.source} <ExternalLink aria-hidden="true" size={14} /></a> : null}
        </aside>
      </section>

      <nav className="sticky top-16 z-40 border-y border-slate-200 bg-white/95 backdrop-blur" aria-label={t.products.productInformation}>
        <div className="container flex max-w-[90rem] gap-7 overflow-x-auto">
          {tabs.map((tab) => <button key={tab.id} type="button" onClick={() => scrollToSection(tab.id)} className={`relative min-h-14 flex-none text-sm font-medium transition-colors ${activeTab === tab.id ? "text-[var(--cta)] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[var(--cta)]" : "text-slate-500 hover:text-slate-900"}`}>{tab.label}</button>)}
        </div>
      </nav>

      <section id="overview" className="scroll-mt-36 bg-[var(--product-surface)] py-14 md:py-20">
        <div className="container max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-[var(--cta)]">{t.products.overview}</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-[-.035em] md:text-4xl">{displayName.title}</h2>
          {content.introHtml ? <div className="product-feature-copy mt-7 max-w-4xl text-[15px] leading-7 text-[var(--product-muted)]" dangerouslySetInnerHTML={{ __html: content.introHtml }} /> : <p className="mt-6 max-w-3xl text-base leading-7 text-[var(--product-muted)]">{description}</p>}
          {content.sections.length ? <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{content.sections.slice(0, 4).map((feature) => <div key={feature.heading} className="rounded-2xl bg-white p-5"><Check aria-hidden="true" className="text-[var(--cta)]" size={18} /><h3 className="mt-4 text-sm font-semibold leading-6">{feature.heading}</h3></div>)}</div> : null}
        </div>
      </section>

      {hasDetails ? (
        <section id="details" className="scroll-mt-36 bg-white py-14 md:py-20">
          <div className="container max-w-6xl">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-[var(--cta)]">{t.products.details}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-.035em] md:text-4xl">{t.products.featureStory}</h2>

            {content.sections.length ? <div className="mt-12 space-y-16 md:space-y-24">{content.sections.map((feature, index) => (
              <article key={`${feature.heading}-${index}`} className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
                {feature.image ? <div className={`relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-[var(--product-surface)] ${index % 2 ? "md:order-2" : ""}`}><Image src={feature.image} alt={feature.heading} fill className="object-contain" sizes="(min-width: 768px) 50vw, 100vw" /></div> : null}
                <div className={feature.image ? "" : "md:col-span-2 max-w-4xl"}><h3 className="text-2xl font-semibold leading-tight tracking-[-.025em] md:text-3xl">{feature.heading}</h3>{feature.contentHtml ? <div className="product-feature-copy mt-5 text-[15px] leading-7 text-[var(--product-muted)]" dangerouslySetInnerHTML={{ __html: feature.contentHtml }} /> : null}</div>
              </article>
            ))}</div> : importedProduct?.descriptionHtml ? <div className="product-feature-copy mt-10 max-w-4xl text-[15px] leading-7 text-[var(--product-muted)]" dangerouslySetInnerHTML={{ __html: cleanContentHtml(importedProduct.descriptionHtml.replace(/<img[^>]*>/gi, "")) }} /> : null}

            {content.extraImages.length ? <div className="mt-16 grid gap-4 sm:grid-cols-2">{content.extraImages.map((image, index) => <div key={`${image}-${index}`} className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--product-surface)]"><Image src={image} alt={`${fullName} ${content.sections.length + index + 1}`} fill className="object-contain" sizes="(min-width: 640px) 50vw, 100vw" /></div>)}</div> : null}

            {importedProduct?.variations.length ? <div className="mt-16"><h3 className="text-2xl font-semibold tracking-[-.025em]">{t.products.variations}</h3><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{importedProduct.variations.map((variant, index) => <div key={String(variant.id ?? index)} className="rounded-2xl bg-[var(--product-surface)] p-4">{typeof variant.image === "string" && variant.image ? <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-xl bg-white"><Image src={variant.image} alt={variantLabel(variant)} fill className="object-contain p-2" sizes="320px" /></div> : null}<p className="font-semibold">{variantLabel(variant)}</p>{typeof variant.sku === "string" && variant.sku ? <p className="mt-1 text-xs text-slate-500">{t.products.sku}: {variant.sku}</p> : null}{typeof variant.price === "number" ? <p className="mt-2 font-semibold text-[var(--cta)]">{formatPrice(variant.price)}</p> : null}</div>)}</div></div> : null}
          </div>
        </section>
      ) : null}

      {hasSpecifications ? (
        <section id="specifications" className="scroll-mt-36 bg-[var(--product-surface)] py-14 md:py-20">
          <div className="container max-w-5xl"><h2 className="text-3xl font-semibold tracking-[-.035em]">{t.products.specifications}</h2><dl className="mt-8 overflow-hidden rounded-2xl bg-white px-5 sm:px-8">{specifications.map((row) => <div key={`${row.label}-${row.value}`} className="grid gap-2 border-b border-slate-200 py-5 last:border-b-0 sm:grid-cols-[minmax(10rem,.7fr)_1.3fr]"><dt className="text-sm text-[var(--product-muted)]">{row.label}</dt><dd className="text-sm font-medium">{row.value}</dd></div>)}</dl></div>
        </section>
      ) : null}

      <section className="border-t border-slate-200 bg-white py-12">
        <div className="container max-w-6xl"><h2 className="text-sm font-semibold text-[var(--product-muted)]">{t.products.fullName}</h2><p className="mt-2 text-sm leading-6 text-slate-700">{fullName}</p></div>
      </section>

      {relatedProducts.length ? <section className="related-products-section bg-[var(--product-surface)] py-14 md:py-20"><div className="container max-w-[90rem]"><h2 className="text-2xl font-semibold tracking-[-.03em] sm:text-3xl">{t.products.related}</h2><div className="related-products-grid mt-7 md:mt-8">{relatedProducts.map((related) => <RelatedProductCard key={related._id} product={related} />)}</div></div></section> : null}
    </main>
  );
}
