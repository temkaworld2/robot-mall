import type { CatalogCategory } from "@/lib/catalog-products";

export type MegaMenuProduct = {
  _id: string;
  name: string;
  image: string;
  href: string;
};

export type MegaMenuCategory = {
  key: CatalogCategory;
  label: string;
  href: string;
  products: MegaMenuProduct[];
};

export type MegaMenuBrand = {
  name: string;
  image: string;
  href: string;
};

export type MegaMenuData = {
  categories: MegaMenuCategory[];
  brands: MegaMenuBrand[];
  allProductsLabel: string;
  viewCategoryLabel: string;
};
