import ProductDetail from "@/components/product/ProductDetail";
import { getCatalogProducts, getMamibotProduct, getMamibotProductIds, getRelatedMamibotProducts } from "@/lib/catalog-products";

const featuredProductIds = ["featured-escalator-machine", "featured-pudu-cc1", "featured-unitree-go2"];

export async function generateStaticParams() {
  return ["mn", "en"].flatMap((locale) => [...featuredProductIds, ...getMamibotProductIds()].map((id) => ({ locale, id })));
}

export default async function Page({ params }: PageProps<"/[locale]/products/[id]">) {
  const { id, locale } = await params;
  const importedProduct = getMamibotProduct(id);
  const catalogProduct = getCatalogProducts(locale).find((product) => product._id === id);
  const relatedProducts = importedProduct ? getRelatedMamibotProducts(importedProduct) : [];
  return <ProductDetail productId={id} catalogProduct={catalogProduct} importedProduct={importedProduct} relatedProducts={relatedProducts} />;
}
