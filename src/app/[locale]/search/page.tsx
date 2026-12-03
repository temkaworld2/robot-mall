import { Search } from "lucide-react";
import { CatalogProductCard } from "@/components/product/CatalogProductCard";
import { getCatalogProducts } from "@/lib/catalog-products";
import { searchProducts } from "@/lib/product-search";

type SearchPageProps = PageProps<"/[locale]/search"> & {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ params, searchParams }: SearchPageProps) {
  const { locale } = await params;
  const { q = "" } = await searchParams;
  const query = q.trim();
  const isMn = locale === "mn";
  const results = searchProducts(getCatalogProducts(locale), query);

  return (
    <main className="product-search-page">
      <div className="container">
        <header className="product-search-header">
          <span className="product-search-header-icon" aria-hidden="true"><Search size={22} /></span>
          <div>
            <h1>{isMn ? "Хайлтын үр дүн" : "Search results"}</h1>
            {query ? <p>{isMn ? `“${query}” хайлтаар ${results.length} бүтээгдэхүүн олдлоо.` : `${results.length} products found for “${query}”.`}</p> : <p>{isMn ? "Хайх бүтээгдэхүүний нэр, брэнд эсвэл ангиллыг оруулна уу." : "Enter a product name, brand, or category to search."}</p>}
          </div>
        </header>

        {query && results.length ? (
          <section className="catalog-products-grid" aria-label={isMn ? "Хайлтын бүтээгдэхүүнүүд" : "Search products"}>
            {results.map((product) => <CatalogProductCard key={product._id} product={product} />)}
          </section>
        ) : query ? (
          <section className="product-search-empty">
            <Search aria-hidden="true" size={28} />
            <h2>{isMn ? "Илэрц олдсонгүй" : "No products found"}</h2>
            <p>{isMn ? "Өөр нэр, брэнд эсвэл ангиллаар дахин хайна уу." : "Try another product name, brand, or category."}</p>
          </section>
        ) : null}
      </div>
    </main>
  );
}
