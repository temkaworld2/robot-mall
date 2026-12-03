import "server-only";

import { getCatalogProducts, type CatalogCategory, type CatalogProduct } from "@/lib/catalog-products";
import { getSiteCopy } from "@/lib/site-copy";
import type { MegaMenuBrand, MegaMenuData, MegaMenuProduct } from "@/types/mega-menu";

const categoryOrder: CatalogCategory[] = ["cleaning", "robot", "massage", "electronics", "accessories"];

const brandLogoFiles: Record<string, string> = {
  Aurzen: "aurzen.png",
  Bissell: "bissell.png",
  iRobot: "irobot.png",
  Keina: "keina.png",
  Mamibot: "mamibot.png",
  PUDU: "pudu.png",
  Tohome: "tohome.png",
  TYMO: "tymo.png",
  VOLTME: "voltme.png",
};

function categoryRelevance(product: CatalogProduct, category: CatalogCategory) {
  const searchable = `${product.name ?? ""} ${product.brand ?? ""} ${product.sourceCategory ?? ""}`.toLocaleLowerCase();
  if (category === "electronics" && /проектор|projector|aurzen/.test(searchable)) return 1000;
  if (category === "electronics" && /voltme|power|цэнэглэгч|charger|cable/.test(searchable)) return 700;
  if (category === "massage" && /сандал|chair/.test(searchable)) return 400;
  return 0;
}

function productPriority(product: CatalogProduct, category: CatalogCategory) {
  return (
    categoryRelevance(product, category) +
    (product.featuredPrimary ? 1000 : 0) +
    (product.bestseller ? 500 : 0) +
    (product.inStock === false ? 0 : 100) +
    (product.discountPercent ?? 0)
  );
}

function selectProducts(products: CatalogProduct[], category: CatalogCategory): MegaMenuProduct[] {
  return products
    .filter((product) => {
      const hasImage = Boolean(product.attachment?.url);
      const matchesCategory = product.categories.includes(category);
      const isRelevantProduct = category === "accessories" || (
        !product.categories.includes("accessories") &&
        (category !== "cleaning" || !product.categories.includes("massage"))
      );
      return hasImage && matchesCategory && isRelevantProduct;
    })
    .sort((first, second) => productPriority(second, category) - productPriority(first, category))
    .slice(0, 5)
    .flatMap((product) => {
      const image = product.attachment?.url;
      return image ? [{ _id: product._id, name: product.name ?? product.featuredDescription, image, href: product.linkHref }] : [];
    });
}

export function getMegaMenuData(locale: string): MegaMenuData {
  const copy = getSiteCopy(locale);
  const products = getCatalogProducts(locale);
  const labels: Record<CatalogCategory, string> = {
    cleaning: copy.products.cleaning,
    robot: copy.products.robot,
    massage: copy.products.massage,
    electronics: copy.products.electronics,
    accessories: copy.products.accessories,
  };
  const brands: MegaMenuBrand[] = [...new Set(products.map((product) => product.brand?.trim()).filter((brand): brand is string => Boolean(brand)))]
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({
      name,
      image: `/images/brands/${brandLogoFiles[name] ?? `${name.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`}`,
      href: `/products?brand=${encodeURIComponent(name)}`,
    }));

  return {
    categories: categoryOrder
      .map((category) => ({
        key: category,
        label: labels[category],
        href: `/products?category=${category}`,
        products: selectProducts(products, category),
      }))
      .filter((category) => category.products.length > 0),
    brands,
    allProductsLabel: copy.products.all,
    viewCategoryLabel: copy.common.viewAll,
  };
}
