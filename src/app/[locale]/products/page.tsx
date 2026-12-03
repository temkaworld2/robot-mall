import { ProductsCatalog } from "@/components/product/ProductsCatalog";
import { getCatalogProducts, isCatalogCategory } from "@/lib/catalog-products";
import { getSiteCopy } from "@/lib/site-copy";

type ProductsPageProps = PageProps<"/[locale]/products"> & {
  searchParams: Promise<{ category?: string; brand?: string }>;
};

export default async function ProductsPage({ params, searchParams }: ProductsPageProps) {
  const { locale } = await params;
  const { category, brand } = await searchParams;
  const t = getSiteCopy(locale);
  const products = getCatalogProducts(locale);
  const initialCategory = isCatalogCategory(category) ? category : "all";
  const initialBrand = brand && products.some((product) => product.brand === brand) ? brand : "all";

  return <ProductsCatalog key={`${initialCategory}:${initialBrand}`} title={t.products.title} lead={t.products.lead} copy={t.products} products={products} initialCategory={initialCategory} initialBrand={initialBrand} />;
}
