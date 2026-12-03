import Image from "@/components/common/Image";
import { Link } from "@/i18n/routing";
import { formatPrice } from "@/lib/utils";
import type { CatalogProduct } from "@/lib/catalog-products";
import { QuickAddCartButton } from "@/components/product/QuickAddCartButton";

type CatalogProductCardProps = {
  product: CatalogProduct;
};

export function CatalogProductCard({ product }: CatalogProductCardProps) {
  const primaryImage = product.attachment?.url;
  const hoverImage = product.attachmentMore?.[0]?.url;
  const hasPrice = Boolean(product.unitPrice);
  const hasDiscount = Boolean(
    product.discountPercent &&
      product.originalPrice &&
      product.unitPrice &&
      product.originalPrice > product.unitPrice
  );

  return (
    <article className="catalog-minimal-card group relative h-full overflow-hidden rounded-[6px] border border-slate-200/70 bg-white text-[var(--foreground)]">
      <Link
        href={product.linkHref}
        className="block h-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--cta)]"
        aria-label={product.name || "ROBOT MALL product"}
      >
        <div className="flex h-full flex-col">
        <div className="catalog-minimal-media relative overflow-hidden bg-[var(--product-surface)]">
          {hasDiscount ? (
            <span className="absolute left-3 top-3 z-20 rounded-full bg-[var(--sale)] px-2.5 py-1 text-[11px] font-bold leading-none text-white">
              -{product.discountPercent}%
            </span>
          ) : null}

          {primaryImage ? (
            <>
              <Image
                src={primaryImage}
                alt={product.name || ""}
                fill
                sizes="(min-width: 1720px) 18vw, (min-width: 1280px) 20vw, (min-width: 1024px) 26vw, 50vw"
                className={`catalog-minimal-image catalog-minimal-image-primary object-contain p-2.5 sm:p-3 ${hoverImage ? "catalog-minimal-image-swappable" : ""}`}
              />
              {hoverImage ? (
                <Image
                  src={hoverImage}
                  alt=""
                  fill
                  sizes="(min-width: 1720px) 18vw, (min-width: 1280px) 20vw, (min-width: 1024px) 26vw, 50vw"
                  className="catalog-minimal-image catalog-minimal-image-secondary object-contain p-2.5 sm:p-3"
                />
              ) : null}
            </>
          ) : (
            <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
              <div className="h-14 w-28 rounded-2xl bg-slate-200" />
            </div>
          )}
        </div>

        <div className="flex min-h-[5.5rem] flex-col px-3 pb-3 pt-2.5 sm:px-3.5 sm:pb-3.5">
          <p className="line-clamp-2 min-h-[2.7em] text-[13px] font-medium leading-[1.35] text-[var(--product-text)] sm:text-sm">
            {product.name || "ROBOT MALL product"}
          </p>

          {hasPrice ? (
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pr-12">
              <p className="text-base font-semibold tracking-[-.02em] text-[var(--product-text)] sm:text-[17px]">
                {formatPrice(product.unitPrice || 0)}
              </p>
              {hasDiscount && product.originalPrice ? (
                <p className="text-xs font-medium text-slate-400 line-through sm:text-[13px]">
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
