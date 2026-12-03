import { PreorderExperience } from "@/components/preorder/PreorderExperience";
import { getPreorderEligibleProducts } from "@/lib/catalog-products";

type PreorderPageProps = PageProps<"/[locale]/preorder"> & {
  searchParams: Promise<{ product?: string }>;
};

export default async function PreorderPage({ params, searchParams }: PreorderPageProps) {
  const { locale } = await params;
  const { product } = await searchParams;
  return <PreorderExperience locale={locale} products={getPreorderEligibleProducts(locale)} initialProductId={product} storageAvailable={false} />;
}
