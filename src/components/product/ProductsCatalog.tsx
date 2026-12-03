"use client";

import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { useLocale } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { CatalogProductCard } from "@/components/product/CatalogProductCard";
import type { CatalogCategory, CatalogProduct } from "@/lib/catalog-products";

type ProductsCatalogCopy = {
  search: string;
  all: string;
  cleaning: string;
  robot: string;
  massage: string;
  electronics: string;
  accessories: string;
  brand: string;
  sourceCategory: string;
  sort: string;
  newest: string;
  priceLow: string;
  priceHigh: string;
  discounted: string;
  loadMore: string;
  showing: string;
  of: string;
  emptyTitle: string;
  emptyLead: string;
  category: string;
};

type ProductsCatalogProps = {
  title: string;
  lead: string;
  copy: ProductsCatalogCopy;
  products: CatalogProduct[];
  initialCategory?: CatalogCategory | "all";
  initialBrand?: string;
};

const categoryOrder: CatalogCategory[] = ["cleaning", "robot", "massage", "electronics", "accessories"];
const sidebarCategoryOrder = [
  "Mamibot",
  "iRobot",
  "Массаж",
  "Bissell",
  "Hoover",
  "Aurzen",
  "Voltme",
  "Keina",
  "PUDU",
  "Tohome",
  "TYMO",
  "Open box",
  "Сэлбэг хэрэгсэл",
  "Аяллын хэрэгсэл",
] as const;

function matchesSidebarCategory(product: CatalogProduct, label: string) {
  const normalizedLabel = label.toLocaleLowerCase();
  return (
    product.brand?.toLocaleLowerCase() === normalizedLabel ||
    product.sourceCategory?.toLocaleLowerCase() === normalizedLabel ||
    (label === "Hoover" && product.name?.toLocaleLowerCase().includes("hoover"))
  );
}

export function ProductsCatalog({ title, lead, copy, products, initialCategory = "all", initialBrand = "all" }: ProductsCatalogProps) {
  const locale = useLocale();
  const sectionRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CatalogCategory | "all">(initialCategory);
  const [brand, setBrand] = useState(initialBrand);
  const [sourceCategory, setSourceCategory] = useState("all");
  const [sort, setSort] = useState<"newest" | "price-low" | "price-high">("newest");
  const [discountedOnly, setDiscountedOnly] = useState(false);
  const [sidebarCategory, setSidebarCategory] = useState("all");
  const [expandedSidebarCategories, setExpandedSidebarCategories] = useState<string[]>([]);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);
  const [animationReady, setAnimationReady] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(section);
    setAnimationReady(true);
    return () => observer.disconnect();
  }, []);

  const brands = useMemo(() => [...new Set(products.map((product) => product.brand).filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b)), [products]);
  const sourceCategories = useMemo(
    () => [...new Set(products.map((product) => product.sourceCategory).filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b)),
    [products]
  );
  const sidebarCategories = useMemo(
    () => sidebarCategoryOrder.map((label) => {
      const matching = products.filter((product) => matchesSidebarCategory(product, label));
      const children = [...new Set(matching.map((product) => product.sourceCategory).filter((value): value is string => Boolean(value) && value !== label))];
      return { label, children };
    }).filter(({ label }) => products.some((product) => matchesSidebarCategory(product, label))),
    [products]
  );

  const matchingProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();

    const filtered = products.filter((product) => {
      const matchesCategory = category === "all" || product.categories.includes(category);
      const matchesBrand = brand === "all" || product.brand === brand;
      const matchesSourceCategory = sourceCategory === "all" || product.sourceCategory === sourceCategory;
      const [sidebarParent, sidebarChild] = sidebarCategory.split("::");
      const matchesSidebar = sidebarCategory === "all" || (
        matchesSidebarCategory(product, sidebarParent) && (!sidebarChild || product.sourceCategory === sidebarChild)
      );
      const matchesDiscount = !discountedOnly || Boolean(product.discountPercent);
      const matchesQuery = !normalizedQuery || `${product.name} ${product.featuredDescription} ${product.brand ?? ""} ${product.sourceCategory ?? ""}`.toLocaleLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesBrand && matchesSourceCategory && matchesSidebar && matchesDiscount && matchesQuery;
    });
    if (sort === "price-low") return filtered.sort((a, b) => (a.unitPrice ?? 0) - (b.unitPrice ?? 0));
    if (sort === "price-high") return filtered.sort((a, b) => (b.unitPrice ?? 0) - (a.unitPrice ?? 0));
    return filtered;
  }, [brand, category, discountedOnly, products, query, sidebarCategory, sort, sourceCategory]);

  const categoryLabels: Record<CatalogCategory, string> = {
    cleaning: copy.cleaning,
    robot: copy.robot,
    massage: copy.massage,
    electronics: copy.electronics,
    accessories: copy.accessories,
  };
  const selectedCategoryLabel = category === "all" ? copy.all : categoryLabels[category];
  const homeLabel = locale === "mn" ? "Нүүр" : "Home";
  const filterLabel = locale === "mn" ? "Шүүлтүүр" : "Filters";

  function selectSidebarCategory(value: string) {
    setSidebarCategory(value);
    setBrand("all");
    setSourceCategory("all");
    setVisibleCount(24);
    setMobileCategoriesOpen(false);
  }

  function toggleSidebarCategory(value: string) {
    setExpandedSidebarCategories((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  }

  return (
    <main className="catalog-page text-slate-950">
      <section className="catalog-page-heading bg-white">
        <div className="products-catalog container">
          <nav className="catalog-breadcrumb" aria-label={locale === "mn" ? "Замчилгаа" : "Breadcrumb"}>
            <span>{homeLabel}</span><span aria-hidden="true">/</span><span>{title}</span>
            {category !== "all" ? <><span aria-hidden="true">/</span><span className="text-[var(--product-text)]">{selectedCategoryLabel}</span></> : null}
          </nav>
          <h1 className="catalog-page-title">{selectedCategoryLabel}</h1>
          <p className="sr-only">{lead}</p>

          <div className="catalog-page-controls">
            <button
              type="button"
              className="catalog-mobile-category-toggle"
              aria-expanded={mobileCategoriesOpen}
              aria-controls="catalog-category-sidebar"
              onClick={() => setMobileCategoriesOpen((open) => !open)}
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span>{filterLabel}</span>
              <ChevronDown size={15} aria-hidden="true" />
            </button>
            <label className="catalog-toolbar-search">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" size={17} aria-hidden="true" />
              <input
                type="search"
                aria-label={copy.search}
                value={query}
                onChange={(event) => { setQuery(event.target.value); setVisibleCount(24); }}
                placeholder={copy.search}
                className="catalog-toolbar-search-input"
              />
            </label>
            <select aria-label={copy.sort} value={sort} onChange={(event) => { setSort(event.target.value as "newest" | "price-low" | "price-high"); setVisibleCount(24); }} className="catalog-sort-control">
              <option value="newest">{copy.newest}</option>
              <option value="price-low">{copy.priceLow}</option>
              <option value="price-high">{copy.priceHigh}</option>
            </select>
            <p className="catalog-result-count">{matchingProducts.length} {locale === "mn" ? "бүтээгдэхүүн" : "products"}</p>
          </div>

          <div className="catalog-category-tabs" aria-label={copy.category}>
            <button type="button" onClick={() => { setCategory("all"); setVisibleCount(24); }} aria-pressed={category === "all"} data-active={category === "all" ? "true" : undefined}>{copy.all}</button>
            {categoryOrder.map((value) => (
              <button key={value} type="button" onClick={() => { setCategory(value); setVisibleCount(24); }} aria-pressed={category === value} data-active={category === value ? "true" : undefined}>{categoryLabels[value]}</button>
            ))}
          </div>
        </div>
      </section>

      <section ref={sectionRef} className="catalog-products-surface" data-animation-ready={animationReady ? "true" : undefined} data-revealed={revealed ? "true" : undefined}>
        <div className="products-catalog container catalog-results-layout">
          <aside id="catalog-category-sidebar" className="catalog-category-sidebar" data-mobile-open={mobileCategoriesOpen ? "true" : "false"} aria-label={copy.category}>
            <h2 className="catalog-category-heading">{filterLabel}</h2>
            <div className="catalog-filter-section">
              <p className="catalog-filter-label">{copy.category}</p>
              <div className="catalog-category-list">
              <button
                type="button"
                className="catalog-category-item"
                data-active={sidebarCategory === "all" ? "true" : undefined}
                aria-pressed={sidebarCategory === "all"}
                onClick={() => selectSidebarCategory("all")}
              >
                <span>{copy.all}</span>
              </button>
              {sidebarCategories.map(({ label, children }) => {
                const expanded = expandedSidebarCategories.includes(label);
                const parentActive = sidebarCategory === label;

                return (
                  <div key={label} className="catalog-category-group" data-expanded={expanded ? "true" : undefined}>
                    <div className="catalog-category-row">
                      <button
                        type="button"
                        className="catalog-category-item"
                        data-active={parentActive ? "true" : undefined}
                        aria-pressed={parentActive}
                        onClick={() => selectSidebarCategory(label)}
                      >
                        <span>{label}</span>
                      </button>
                      {children.length ? (
                        <button
                          type="button"
                          className="catalog-category-expand"
                          aria-label={`${label} ${copy.category}`}
                          aria-expanded={expanded}
                          onClick={() => toggleSidebarCategory(label)}
                        >
                          <ChevronDown size={15} aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                    {children.length ? (
                      <div className="catalog-subcategory-list" data-open={expanded ? "true" : "false"}>
                        {children.map((child) => {
                          const childKey = `${label}::${child}`;
                          const childActive = sidebarCategory === childKey;
                          return (
                            <button
                              key={child}
                              type="button"
                              className="catalog-subcategory-item"
                              data-active={childActive ? "true" : undefined}
                              aria-pressed={childActive}
                              onClick={() => selectSidebarCategory(childKey)}
                            >
                              {child}
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
              </div>
            </div>
            <div className="catalog-filter-section">
              <label className="catalog-filter-label" htmlFor="catalog-brand-filter">{copy.brand}</label>
              <select id="catalog-brand-filter" aria-label={copy.brand} value={brand} onChange={(event) => { setBrand(event.target.value); setSidebarCategory("all"); setVisibleCount(24); }} className="catalog-sidebar-control">
                <option value="all">{copy.brand}</option>
                {brands.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </div>
            <div className="catalog-filter-section">
              <label className="catalog-filter-label" htmlFor="catalog-source-filter">{copy.sourceCategory}</label>
              <select id="catalog-source-filter" aria-label={copy.sourceCategory} value={sourceCategory} onChange={(event) => { setSourceCategory(event.target.value); setSidebarCategory("all"); setVisibleCount(24); }} className="catalog-sidebar-control">
                <option value="all">{copy.sourceCategory}</option>
                {sourceCategories.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </div>
            <div className="catalog-filter-section">
              <button type="button" aria-pressed={discountedOnly} onClick={() => { setDiscountedOnly((value) => !value); setVisibleCount(24); }} className="catalog-discount-filter" data-active={discountedOnly ? "true" : undefined}>
                <span className="catalog-filter-check" aria-hidden="true">{discountedOnly ? "✓" : ""}</span>{copy.discounted}
              </button>
            </div>
          </aside>

          <div className="min-w-0">
            {matchingProducts.length ? (
              <div className="catalog-products-grid">
                {matchingProducts.slice(0, visibleCount).map((product, index) => (
                  <div key={product._id} className={`products-catalog-card products-catalog-card-${index + 1}`}>
                    <CatalogProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[1.25rem] bg-[var(--card)] px-6 py-16 text-center shadow-[0_14px_32px_rgba(15,23,42,.05)]">
                <p className="text-xl font-semibold tracking-[-.025em]">{copy.emptyTitle}</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{copy.emptyLead}</p>
              </div>
            )}
            {matchingProducts.length ? (
              <div className="mt-10 flex flex-col items-center gap-4">
                <p className="text-sm font-semibold text-slate-500">{copy.showing} {Math.min(visibleCount, matchingProducts.length)} {copy.of} {matchingProducts.length}</p>
                {visibleCount < matchingProducts.length ? (
                  <button type="button" onClick={() => setVisibleCount((count) => count + 24)} className="rounded-full bg-[var(--cta)] px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--blue-deep)]">
                    {copy.loadMore}
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
