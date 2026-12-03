import type { Product } from "@/graphql/ecommerce/queries/product";
import { getSiteCopy } from "@/lib/site-copy";
import importedProducts from "@/data/mamibot-products.json";
import type { MamibotProduct } from "@/types/mamibot-product";

export type CatalogCategory = "cleaning" | "robot" | "massage" | "electronics" | "accessories";

const catalogCategories: CatalogCategory[] = ["cleaning", "robot", "massage", "electronics", "accessories"];

export function isCatalogCategory(value: string | undefined): value is CatalogCategory {
  return Boolean(value && catalogCategories.includes(value as CatalogCategory));
}

export type CatalogProduct = Product & {
  featuredDescription: string;
  categories: CatalogCategory[];
  linkHref: string;
  featuredPrimary?: boolean;
  brand?: string;
  sourceCategory?: string;
  originalPrice?: number | null;
  discountPercent?: number | null;
  discountStartedAt?: string | null;
  discountEndsAt?: string | null;
  inStock?: boolean | null;
  preorder?: boolean;
  featured?: boolean;
  bestseller?: boolean;
  sourceCreatedAt?: string | null;
  requiresVariantSelection?: boolean;
};

const catalogProductCategories: Record<string, CatalogCategory[]> = {
  "featured-escalator-machine": ["cleaning"],
  "featured-pudu-cc1": ["cleaning", "robot"],
  "featured-unitree-go2": ["robot"],
};

const mamibotProducts = importedProducts as MamibotProduct[];

function mapBroadCategories(product: MamibotProduct): CatalogCategory[] {
  const values = new Set<CatalogCategory>();
  const searchable = `${product.name} ${product.category} ${product.brand}`.toLocaleLowerCase();
  const accessoryCategoryIds = new Set(["126378", "288267", "288268", "288269", "288283", "288284", "288285", "288286", "288287", "288288", "354059"]);
  if (product.sourceCategoryId === "331663") values.add("massage");
  if (["287716", "287754", "287755", "287756", "287757", "287758", "287759", "287760", "288146", "215464", "334702"].includes(product.sourceCategoryId)) values.add("electronics");
  if (accessoryCategoryIds.has(product.sourceCategoryId) || /сэлбэг|шүүлтүүр|алчуур|гол шүүр|батарей|цэнэглэгч|савны|танк|хогийн уут/.test(searchable)) values.add("accessories");
  if (/robot|робот|roomba|exvac|mopa|pudu/i.test(searchable)) values.add("robot");
  if (!values.size || /цэвэрл|угаагч|тоос сор|bissell|hoover|keina|tohome|mamibot/i.test(searchable)) values.add("cleaning");
  return [...values];
}

function getSpecialtyProducts(locale: string): CatalogProduct[] {
  return getSiteCopy(locale).home.catalogProducts.map((product) => ({
    _id: product.id,
    name: product.title,
    description: product.description,
    unitPrice: 0,
    attachment: { url: product.image },
    featuredDescription: product.description,
    featuredPrimary: product.primary,
    categories: catalogProductCategories[product.id] ?? [],
    linkHref: `/products/${product.id}`,
  }));
}

export function getCatalogProducts(locale: string): CatalogProduct[] {
  const imported: CatalogProduct[] = mamibotProducts.map((product) => ({
    _id: product.sourceId,
    name: product.name,
    description: product.shortDescription,
    unitPrice: product.currentPrice ?? 0,
    remainder: product.stock ?? undefined,
    attachment: product.images[0] ? { url: product.images[0] } : undefined,
    attachmentMore: product.images.slice(1).map((url) => ({ url })),
    featuredDescription: product.shortDescription,
    categories: mapBroadCategories(product),
    linkHref: `/products/${product.sourceId}`,
    brand: product.brand,
    sourceCategory: product.category,
    originalPrice: product.originalPrice,
    discountPercent: product.discountPercent,
    discountStartedAt: product.discountStartedAt,
    discountEndsAt: product.discountEndsAt,
    inStock: product.inStock,
    preorder: product.preorder,
    featured: product.featured,
    bestseller: product.bestseller,
    sourceCreatedAt: product.sourceCreatedAt,
    requiresVariantSelection: product.variations.length > 0,
  }));
  return [...imported, ...getSpecialtyProducts(locale)];
}

export function getMamibotProduct(productId: string): MamibotProduct | undefined {
  return mamibotProducts.find((product) => product.sourceId === productId);
}

export function isPreorderEligibleProduct(product: MamibotProduct): boolean {
  return product.preorder || product.inStock === false || (product.stock !== null && product.stock <= 0);
}

export function getPreorderEligibleProducts(locale: string): CatalogProduct[] {
  const eligibleIds = new Set(mamibotProducts.filter(isPreorderEligibleProduct).map((product) => product.sourceId));
  return getCatalogProducts(locale).filter((product) => eligibleIds.has(product._id));
}

export function getRelatedMamibotProducts(product: MamibotProduct, limit = 4): CatalogProduct[] {
  return getCatalogProducts("mn")
    .filter((candidate) => candidate._id !== product.sourceId && (candidate.sourceCategory === product.category || candidate.brand === product.brand))
    .slice(0, limit);
}

export function getMamibotProductIds(): string[] {
  return mamibotProducts.map((product) => product.sourceId);
}
