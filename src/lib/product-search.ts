import type { CatalogCategory, CatalogProduct } from "@/lib/catalog-products";

export type NavbarSearchProduct = {
  _id: string;
  name: string;
  brand?: string;
  sourceCategory?: string;
  categories: CatalogCategory[];
  href: string;
  image?: string;
  unitPrice: number;
};

type ProductSearchFields = {
  name?: string | null;
  brand?: string;
  sourceCategory?: string;
  categories: CatalogCategory[];
};

const categorySearchTerms: Record<CatalogCategory, string> = {
  cleaning: "cleaning cleaner vacuum floor washer цэвэрлэгээ цэвэрлэгч тоос сорогч шал угаагч",
  robot: "robot robotics smart автомат робот технологи ухаалаг",
  massage: "massage chair massager массаж сандал бариа",
  electronics: "electronics projector charger cable power электроник проектор цэнэглэгч кабель",
  accessories: "accessories spare parts filter bag battery сэлбэг хэрэгсэл шүүлтүүр уут батарей",
};

function normalizeSearchValue(value: string) {
  return value
    .normalize("NFKD")
    .toLocaleLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^a-z0-9а-яөүіїґ]+/gi, " ")
    .trim();
}

function getSearchText(product: ProductSearchFields) {
  return normalizeSearchValue([
    product.name ?? "",
    product.brand ?? "",
    product.sourceCategory ?? "",
    ...product.categories,
    ...product.categories.map((category) => categorySearchTerms[category]),
  ].join(" "));
}

export function searchProducts<T extends ProductSearchFields>(products: T[], query: string): T[] {
  const normalizedQuery = normalizeSearchValue(query);
  if (!normalizedQuery) return [];
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

  return products
    .flatMap((product) => {
      const searchText = getSearchText(product);
      if (!tokens.every((token) => searchText.includes(token))) return [];

      const name = normalizeSearchValue(product.name ?? "");
      const brand = normalizeSearchValue(product.brand ?? "");
      const sourceCategory = normalizeSearchValue(product.sourceCategory ?? "");
      const score =
        (name.startsWith(normalizedQuery) ? 120 : 0) +
        (name.includes(normalizedQuery) ? 80 : 0) +
        (brand === normalizedQuery ? 70 : brand.includes(normalizedQuery) ? 45 : 0) +
        (sourceCategory.includes(normalizedQuery) ? 30 : 0);

      return [{ product, score }];
    })
    .sort((first, second) => second.score - first.score || (first.product.name ?? "").localeCompare(second.product.name ?? ""))
    .map(({ product }) => product);
}

export function toNavbarSearchProduct(product: CatalogProduct): NavbarSearchProduct {
  return {
    _id: product._id,
    name: product.name ?? product.featuredDescription,
    brand: product.brand,
    sourceCategory: product.sourceCategory,
    categories: product.categories,
    href: product.linkHref,
    image: product.attachment?.url,
    unitPrice: product.unitPrice ?? 0,
  };
}
