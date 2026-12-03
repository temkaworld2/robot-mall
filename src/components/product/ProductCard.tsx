"use client";

import { useAtom, useSetAtom } from "jotai";
import { useLocale } from "next-intl";
import { Heart, ShoppingCart } from "lucide-react";
import { Link } from "@/i18n/routing";
import Image from "@/components/common/Image";
import { cartDrawerOpenAtom, cartItemsAtom } from "@/store/cart.store";
import { wishlistItemsAtom } from "@/store/wishlist.store";
import { formatPrice } from "@/lib/utils";
import { getSiteCopy } from "@/lib/site-copy";
import type { Product } from "@/graphql/ecommerce/queries/product";

type PresentedProduct = Product & {
  brand?: string;
  originalPrice?: number | null;
  discountPercent?: number | null;
  inStock?: boolean | null;
  preorder?: boolean;
  bestseller?: boolean;
};

type ProductCardProps = {
  product: PresentedProduct;
  featuredDescription?: string;
  featuredPrimary?: boolean;
  linkHref?: string;
  showcase?: boolean;
  catalog?: boolean;
};

export function ProductCard({ product, featuredDescription, featuredPrimary = false, linkHref, showcase = false, catalog = false }: ProductCardProps) {
  const t = getSiteCopy(useLocale());
  const [, setCart] = useAtom(cartItemsAtom);
  const setCartDrawerOpen = useSetAtom(cartDrawerOpenAtom);
  const [wish, setWish] = useAtom(wishlistItemsAtom);
  const isWish = wish.some((item) => item.productId === product._id);
  const productHref = linkHref || "/products/" + product._id;
  const showcaseImageScaleClass = product._id === "featured-pudu-cc1" ? "scale-[.85] group-hover:scale-[.863]" : "group-hover:scale-[1.015]";
  const showcaseHeightClass = catalog ? "h-[38.75rem]" : "lg:h-[38.75rem]";

  const add = () => {
    setCart((previous) => {
      const existing = previous.find((item) => item.productId === product._id);
      return existing
        ? previous.map((item) => (item.productId === product._id ? { ...item, count: item.count + 1 } : item))
        : [
            ...previous,
            {
              productId: product._id,
              productName: product.name,
              unitPrice: product.unitPrice || 0,
              count: 1,
              productImgUrl: product.attachment?.url,
            },
          ];
    });
    setCartDrawerOpen(true);
  };

  if (showcase) {
    return (
      <article className={`group flex min-h-[35rem] flex-col overflow-hidden rounded-[1.25rem] bg-[var(--muted)] text-slate-950 shadow-[0_14px_32px_rgba(15,23,42,.06)] ${showcaseHeightClass}`}>
        <Link href={productHref} className="relative block min-h-[22rem] flex-1 overflow-hidden" aria-label={product.name || t.common.productDetail}>
          <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
            {product.discountPercent ? (
              <span className={catalog
                ? "rounded-full bg-[#DC2626] px-3 py-1 text-xs font-bold text-white"
                : "rounded-full bg-[#E53935] px-4 py-2 text-[15px] font-bold leading-none text-white"}
              >
                -{product.discountPercent}%
              </span>
            ) : null}
            {product.preorder ? <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-white">{t.products.preorder}</span> : null}
          </div>
          {product.attachment?.url ? (
            <Image
              src={product.attachment.url}
              alt={product.name || ""}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className={`object-contain object-center p-7 transition-transform duration-[350ms] ease-out ${showcaseImageScaleClass} motion-reduce:transition-none`}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-16 w-32 rounded-3xl bg-slate-950">
                <div className="m-5 h-4 rounded-full bg-white" />
              </div>
            </div>
          )}
        </Link>

        <div className="flex min-h-[12.5rem] flex-col px-6 pb-6 pt-2">
          <div className="flex items-start justify-between gap-4">
            <Link
              href={productHref}
              className={catalog
                ? "line-clamp-2 text-sm font-semibold leading-[1.35] tracking-[-.01em] text-slate-950 sm:text-[15px] lg:text-base"
                : "line-clamp-2 min-h-[2.8em] min-w-0 flex-1 text-sm font-semibold leading-[1.4] tracking-[-.01em] text-slate-950 sm:text-[15px] lg:text-base"}
            >
              {product.name || "ROBOT MALL product"}
            </Link>
            <button
              type="button"
              aria-label={t.nav.wishlist}
              onClick={() =>
                setWish((previous) =>
                  isWish
                    ? previous.filter((item) => item.productId !== product._id)
                    : [
                        ...previous,
                        {
                          productId: product._id,
                          productName: product.name,
                          unitPrice: product.unitPrice,
                          productImgUrl: product.attachment?.url,
                        },
                      ]
                )
              }
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300 transition-colors duration-300 ${isWish ? "border-[var(--cta)] text-[var(--cta)]" : "text-slate-500 hover:border-[var(--cta)] hover:text-[var(--cta)]"}`}
            >
              <Heart size={17} fill={isWish ? "currentColor" : "none"} />
            </button>
          </div>
          {product.brand ? <p className="mt-3 text-xs font-bold uppercase tracking-[.16em] text-[var(--cta)]">{product.brand}</p> : null}
          {product.unitPrice ? (
            <div className="mt-2 flex flex-wrap items-baseline gap-2">
              <p className="text-lg font-black text-slate-950">{formatPrice(product.unitPrice)}</p>
              {product.originalPrice ? <p className="text-sm font-semibold text-slate-400 line-through">{formatPrice(product.originalPrice)}</p> : null}
            </div>
          ) : (
            <p className="mt-3 line-clamp-2 min-h-[3em] text-sm font-normal leading-[1.5] text-slate-500">{featuredDescription}</p>
          )}
          <div className="mt-auto flex flex-wrap gap-2 pt-5">
            <Link href={productHref} className="inline-flex items-center justify-center rounded-full border border-[var(--cta)] px-4 py-2 text-sm font-semibold text-[var(--cta)] transition-colors duration-300 hover:bg-[var(--secondary)]">
              {t.common.productDetail}
            </Link>
            <button type="button" onClick={add} className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--cta)] px-4 py-2 text-sm font-semibold text-white transition-colors duration-300 hover:bg-[var(--blue-deep)]">
              <ShoppingCart size={16} /> {t.common.addToCart}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`group overflow-hidden rounded-[1.25rem] border border-slate-200/80 bg-white text-slate-950 shadow-[0_16px_44px_rgba(15,23,42,.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(15,23,42,.10)]${featuredPrimary ? " featured-product-primary" : ""}`}>
      <Link href={productHref} className="block bg-[#F7F7F7] p-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1rem] bg-gradient-to-br from-white to-slate-100">
          {product.discountPercent ? <span className="absolute left-3 top-3 z-10 rounded-full bg-[#DC2626] px-3 py-1 text-xs font-bold text-white">-{product.discountPercent}%</span> : null}
          {product.attachment?.url ? (
            <Image src={product.attachment.url} alt={product.name || ""} fill className="object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-16 w-32 rounded-3xl bg-slate-950">
                <div className="m-5 h-4 rounded-full bg-white" />
              </div>
            </div>
          )}
        </div>
      </Link>
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <Link href={productHref} className="font-extrabold">
            {product.name || "ROBOT MALL product"}
          </Link>
          <button
            aria-label={t.nav.wishlist}
            onClick={() =>
              setWish((previous) =>
                isWish
                  ? previous.filter((item) => item.productId !== product._id)
                  : [
                      ...previous,
                      {
                        productId: product._id,
                        productName: product.name,
                        unitPrice: product.unitPrice,
                        productImgUrl: product.attachment?.url,
                      },
                    ]
              )
            }
            className={isWish ? "text-slate-950" : "text-slate-400"}
          >
            <Heart size={19} fill={isWish ? "currentColor" : "none"} />
          </button>
        </div>
        {product.unitPrice ? (
          <div className="flex flex-wrap items-baseline gap-2">
            <p className="text-lg font-black text-slate-950">{formatPrice(product.unitPrice)}</p>
            {product.originalPrice ? <p className="text-xs font-bold text-slate-400 line-through">{formatPrice(product.originalPrice)}</p> : null}
          </div>
        ) : featuredDescription ? (
          <p className="text-sm font-semibold leading-6 text-slate-500">{featuredDescription}</p>
        ) : (
          <p className="text-lg font-black text-slate-950">{formatPrice(product.unitPrice || 0)}</p>
        )}
        <button onClick={add} className="btn btn-primary w-full justify-center">
          <ShoppingCart size={18} /> {t.common.addToCart}
        </button>
      </div>
    </article>
  );
}
