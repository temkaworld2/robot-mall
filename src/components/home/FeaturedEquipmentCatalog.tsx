"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "@/components/common/Image";
import { Link } from "@/i18n/routing";
import type { CatalogProduct } from "@/lib/catalog-products";
import { formatPrice } from "@/lib/utils";
import { QuickAddCartButton } from "@/components/product/QuickAddCartButton";

type ShowcaseTab = "featured" | "newest" | "bestseller";

type FeaturedEquipmentCatalogProps = {
  title: string;
  discountedTitle: string;
  accessoriesTitle: string;
  tabs: Record<ShowcaseTab, string>;
  products: CatalogProduct[];
};

const tabOrder: ShowcaseTab[] = ["featured", "newest", "bestseller"];

function getProductDate(product: CatalogProduct) {
  return product.sourceCreatedAt ? new Date(product.sourceCreatedAt).getTime() : 0;
}

function ShowcaseProductCard({ product }: { product: CatalogProduct }) {
  const primaryImage = product.attachment?.url;
  const hoverImage = product.attachmentMore?.[0]?.url;
  const hasDiscount = Boolean(
    product.discountPercent &&
      product.originalPrice &&
      product.unitPrice &&
      product.originalPrice > product.unitPrice
  );

  return (
    <article className="homepage-showcase-card group relative min-w-0 overflow-hidden border bg-white">
      <Link
        href={product.linkHref}
        className="block h-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--cta)]"
        aria-label={product.name || "ROBOT MALL product"}
      >
        <div className="flex h-full flex-col">
        <div className="homepage-showcase-media relative aspect-square overflow-hidden bg-[var(--product-surface)]">
          {hasDiscount ? (
            <span className="absolute left-3 top-3 z-20 rounded-[3px] bg-[var(--sale)] px-2 py-1 text-[11px] font-semibold leading-none text-white">
              -{product.discountPercent}%
            </span>
          ) : null}

          {primaryImage ? (
            <>
              <Image
                src={primaryImage}
                alt={product.name || ""}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 50vw"
                className={`homepage-showcase-image homepage-showcase-image-primary object-contain p-4 sm:p-5 ${hoverImage ? "homepage-showcase-image-swappable" : ""}`}
              />
              {hoverImage ? (
                <Image
                  src={hoverImage}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 50vw"
                  className="homepage-showcase-image homepage-showcase-image-secondary object-contain p-4 sm:p-5"
                />
              ) : null}
            </>
          ) : (
            <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
              <div className="h-14 w-28 rounded-md bg-[var(--border)]" />
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col px-3.5 pb-4 pt-3.5 sm:px-4 sm:pb-5">
          <h3 className="line-clamp-2 min-h-[2.7em] text-sm font-medium leading-[1.35] text-[var(--product-text)] sm:text-[15px]">
            {product.name || "ROBOT MALL product"}
          </h3>
          {product.unitPrice ? (
            <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-1 pr-12">
              <p className="text-[17px] font-semibold tracking-[-.02em] text-[var(--product-text)] sm:text-lg">
                {formatPrice(product.unitPrice)}
              </p>
              {hasDiscount && product.originalPrice ? (
                <p className="text-xs font-medium text-[var(--product-muted)] line-through sm:text-[13px]">
                  {formatPrice(product.originalPrice)}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
        </div>
      </Link>
      <QuickAddCartButton product={product} />
    </article>
  );
}

type ProductCarouselProps = {
  products: CatalogProduct[];
  id: string;
  labelledBy?: string;
  label?: string;
};

function ProductCarousel({ products, id, labelledBy, label }: ProductCarouselProps) {
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(products.length > 1);
  const trackRef = useRef<HTMLDivElement>(null);

  function syncCarouselState() {
    const track = trackRef.current;
    if (!track) return;
    setCanScrollLeft(track.scrollLeft > 1);
    setCanScrollRight(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
  }

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: 0, behavior: "auto" });
    syncCarouselState();
    const frame = window.requestAnimationFrame(syncCarouselState);
    const observer = new ResizeObserver(syncCarouselState);
    observer.observe(track);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [products.length]);

  function moveCarousel(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    const cards = [...track.querySelectorAll<HTMLElement>(".homepage-showcase-card")];
    if (!cards.length) return;
    const currentIndex = cards.reduce((closest, card, index) => (
      Math.abs(card.offsetLeft - track.scrollLeft) < Math.abs(cards[closest].offsetLeft - track.scrollLeft) ? index : closest
    ), 0);
    const targetIndex = Math.max(0, Math.min(cards.length - 1, currentIndex + direction));
    track.scrollTo({ left: cards[targetIndex].offsetLeft, behavior: "smooth" });
  }

  return (
    <div className="homepage-showcase-carousel">
      <button
        type="button"
        className="carousel-chevron-button homepage-showcase-arrow homepage-showcase-arrow-left"
        aria-label="Previous products"
        disabled={!canScrollLeft}
        onClick={() => moveCarousel(-1)}
      >
        <ChevronLeft aria-hidden="true" size={28} strokeWidth={2.2} />
      </button>
      <div
        ref={trackRef}
        id={id}
        className="homepage-showcase-panel homepage-showcase-track"
        role={labelledBy ? "tabpanel" : "group"}
        aria-labelledby={labelledBy}
        aria-label={label}
        onScroll={syncCarouselState}
      >
        {products.map((product) => (
          <ShowcaseProductCard key={product._id} product={product} />
        ))}
      </div>
      <button
        type="button"
        className="carousel-chevron-button homepage-showcase-arrow homepage-showcase-arrow-right"
        aria-label="Next products"
        disabled={!canScrollRight}
        onClick={() => moveCarousel(1)}
      >
        <ChevronRight aria-hidden="true" size={28} strokeWidth={2.2} />
      </button>
    </div>
  );
}

function productTimestamp(value?: string | null) {
  if (!value) return 0;
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function DiscountedProductsCarousel({ title, products }: { title: string; products: CatalogProduct[] }) {
  const [now, setNow] = useState(() => Date.now());
  const discountedProducts = useMemo(() => products
    .filter((product) => {
      const startsAt = productTimestamp(product.discountStartedAt);
      const endsAt = productTimestamp(product.discountEndsAt);
      return Boolean(
        product.discountPercent &&
        product.originalPrice &&
        product.unitPrice &&
        product.originalPrice > product.unitPrice &&
        product.attachment?.url &&
        (!startsAt || startsAt <= now) &&
        (!endsAt || endsAt > now)
      );
    })
    .sort((first, second) => productTimestamp(second.discountStartedAt) - productTimestamp(first.discountStartedAt)), [now, products]);

  useEffect(() => {
    const nextBoundary = products
      .flatMap((product) => [productTimestamp(product.discountStartedAt), productTimestamp(product.discountEndsAt)])
      .filter((timestamp) => timestamp > now)
      .sort((first, second) => first - second)[0];
    if (!nextBoundary) return;
    const timer = window.setTimeout(() => setNow(Date.now()), Math.min(nextBoundary - now + 50, 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [now, products]);

  if (!discountedProducts.length) return null;

  return (
    <div className="homepage-discounted-products">
      <h2 id="homepage-discounted-title" className="text-center text-[1.6rem] font-semibold leading-tight tracking-[-.03em] text-[var(--product-text)] sm:text-[1.85rem]">
        {title}
      </h2>
      <div className="mt-6">
        <ProductCarousel products={discountedProducts} id="homepage-discounted-panel" labelledBy="homepage-discounted-title" />
      </div>
    </div>
  );
}

function AccessoriesProductsCarousel({ title, products }: { title: string; products: CatalogProduct[] }) {
  const accessoryProducts = useMemo(() => products
    .filter((product) => product.categories.includes("accessories") && product.unitPrice && product.attachment?.url)
    .sort((first, second) => getProductDate(second) - getProductDate(first)), [products]);

  if (!accessoryProducts.length) return null;

  return (
    <div className="homepage-accessories-products">
      <h2 id="homepage-accessories-title" className="text-center text-[1.6rem] font-semibold leading-tight tracking-[-.03em] text-[var(--product-text)] sm:text-[1.85rem]">
        {title}
      </h2>
      <div className="mt-6">
        <ProductCarousel products={accessoryProducts} id="homepage-accessories-panel" labelledBy="homepage-accessories-title" />
      </div>
    </div>
  );
}

export function FeaturedEquipmentCatalog({ title, discountedTitle, accessoriesTitle, tabs, products }: FeaturedEquipmentCatalogProps) {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("featured");

  const productGroups = useMemo<Record<ShowcaseTab, CatalogProduct[]>>(() => {
    const purchasableProducts = products.filter((product) => product.unitPrice && product.attachment?.url);
    const newestProducts = [...purchasableProducts].sort((first, second) => getProductDate(second) - getProductDate(first));

    return {
      featured: purchasableProducts.filter((product) => product.featured),
      newest: newestProducts.slice(0, 12),
      bestseller: purchasableProducts.filter((product) => product.bestseller).slice(0, 12),
    };
  }, [products]);

  return (
    <section
      id="home-equipment-catalog"
      data-scroll-section
      data-scroll-theme="light"
      className="equipment-catalog homepage-showcase-section bg-[var(--product-surface)] text-[var(--product-text)]"
    >
      <div className="container">
        <div className="homepage-showcase-tabs" role="tablist" aria-label={title}>
          {tabOrder.map((tab) => (
            <button
              key={tab}
              id={`homepage-showcase-tab-${tab}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls="homepage-showcase-panel"
              tabIndex={activeTab === tab ? 0 : -1}
              data-active={activeTab === tab ? "true" : undefined}
              onClick={() => setActiveTab(tab)}
            >
              {tabs[tab]}
            </button>
          ))}
        </div>

        <ProductCarousel
          key={activeTab}
          products={productGroups[activeTab]}
          id="homepage-showcase-panel"
          labelledBy={`homepage-showcase-tab-${activeTab}`}
        />

        <DiscountedProductsCarousel title={discountedTitle} products={products} />
        <AccessoriesProductsCarousel title={accessoriesTitle} products={products} />
      </div>
    </section>
  );
}
