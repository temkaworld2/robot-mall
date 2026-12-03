import Image from "@/components/common/Image";
import { Link } from "@/i18n/routing";
import type { CatalogProduct } from "@/lib/catalog-products";
import { formatPrice } from "@/lib/utils";
import { QuickAddCartButton } from "@/components/product/QuickAddCartButton";

type RelatedProductCardProps = {
  product: CatalogProduct;
};

export function RelatedProductCard({ product }: RelatedProductCardProps) {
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
    <article className="related-product-card group relative h-full overflow-hidden bg-white text-[var(--foreground)]">
      <Link
        href={product.linkHref}
        className="block h-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--cta)]"
        aria-label={product.name || "ROBOT MALL product"}
      >
        <div className="flex h-full flex-col">
        <div className="related-product-media relative overflow-hidden bg-[var(--product-surface)]">
          {hasDiscount ? (
            <span className="related-product-badge absolute left-2.5 top-2.5 z-20 rounded-full bg-[var(--sale)] px-2 py-1 text-[10px] font-bold leading-none text-white sm:left-3 sm:top-3 sm:text-[11px]">
              -{product.discountPercent}%
            </span>
          ) : null}

          {primaryImage ? (
            <>
              <Image
                src={primaryImage}
                alt={product.name || ""}
                fill
                sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, (min-width: 480px) 46vw, 92vw"
                className={`related-product-image related-product-image-primary object-contain p-3 ${hoverImage ? "related-product-image-swappable" : ""}`}
              />
              {hoverImage ? (
                <Image
                  src={hoverImage}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, (min-width: 480px) 46vw, 92vw"
                  className="related-product-image related-product-image-secondary object-contain p-3"
                />
              ) : null}
            </>
          ) : (
            <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
              <div className="h-12 w-24 rounded-xl bg-slate-200" />
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col px-3 pb-3 pt-3 sm:px-3.5 sm:pb-3.5">
          <h3 className="line-clamp-2 min-h-[2.8em] text-sm font-medium leading-[1.4] text-[var(--product-text)] sm:text-[15px]">
            {product.name || "ROBOT MALL product"}
          </h3>

          {hasPrice ? (
            <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pr-12">
              <p className="text-lg font-semibold tracking-[-.025em] text-[var(--product-text)] sm:text-[19px]">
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
