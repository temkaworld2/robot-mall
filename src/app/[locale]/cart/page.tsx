"use client";

import { useMemo } from "react";
import { useAtom, useAtomValue } from "jotai";
import { useLocale } from "next-intl";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Image from "@/components/common/Image";
import { Link } from "@/i18n/routing";
import { getCatalogProducts } from "@/lib/catalog-products";
import { getSiteCopy } from "@/lib/site-copy";
import { formatPrice } from "@/lib/utils";
import { cartCountAtom, cartItemsAtom, cartTotalAtom } from "@/store/cart.store";

export default function CartPage() {
  const locale = useLocale();
  const copy = getSiteCopy(locale).cartPage;
  const [items, setItems] = useAtom(cartItemsAtom);
  const total = useAtomValue(cartTotalAtom);
  const itemCount = useAtomValue(cartCountAtom);
  const productsById = useMemo(
    () => new Map(getCatalogProducts(locale).map((product) => [product._id, product])),
    [locale]
  );

  const discountTotal = items.reduce((sum, item) => {
    const product = productsById.get(item.productId);
    const originalPrice = product?.originalPrice;
    const currentCatalogPrice = product?.unitPrice;
    if (!originalPrice || currentCatalogPrice !== item.unitPrice || originalPrice <= item.unitPrice) return sum;
    return sum + (originalPrice - item.unitPrice) * item.count;
  }, 0);
  const productsSubtotal = total + discountTotal;
  const productLabel = itemCount === 1 ? copy.productSingular : copy.productPlural;

  function updateQuantity(productId: string, nextQuantity: number) {
    const quantity = Math.min(99, Math.max(1, nextQuantity));
    setItems((previous) => previous.map((item) => item.productId === productId ? { ...item, count: quantity } : item));
  }

  function removeItem(productId: string) {
    setItems((previous) => previous.filter((item) => item.productId !== productId));
  }

  return (
    <main className="cart-page min-h-[65vh] bg-[var(--product-surface)] text-[var(--product-text)]">
      <div className="container max-w-[90rem] py-8 sm:py-10 lg:py-14">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-[var(--product-muted)] sm:text-sm">
          <Link href="/" className="transition-colors duration-200 hover:text-[var(--cta)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cta)]">{copy.home}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-[var(--product-text)]">{copy.title}</span>
        </nav>

        <header className="mt-5 sm:mt-6">
          <h1 className="text-[1.625rem] font-semibold leading-tight tracking-[-.035em] sm:text-[2rem]">{copy.title}</h1>
          <p className="mt-2 text-sm text-[var(--product-muted)]">{itemCount} {productLabel}</p>
        </header>

        {!items.length ? (
          <section className="cart-empty-state" aria-labelledby="empty-cart-title">
            <div className="cart-empty-icon" aria-hidden="true"><ShoppingBag size={28} strokeWidth={1.6} /></div>
            <h2 id="empty-cart-title" className="mt-5 text-xl font-semibold tracking-[-.025em] sm:text-2xl">{copy.emptyTitle}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--product-muted)] sm:text-[15px]">{copy.emptyDescription}</p>
            <Link href="/products" className="cart-primary-action mt-6">{copy.browseProducts}</Link>
          </section>
        ) : (
          <div className="mt-7 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_23rem] xl:gap-8">
            <section className="cart-items-surface" aria-label={copy.title}>
              {items.map((item) => {
                const product = productsById.get(item.productId);
                const productHref = `/products/${item.productId}`;
                const image = item.productImgUrl || item.imageUrl || product?.attachment?.url;
                const originalPrice = product?.unitPrice === item.unitPrice && product.originalPrice && product.originalPrice > item.unitPrice
                  ? product.originalPrice
                  : null;

                return (
                  <article key={item.productId} className="cart-line-item">
                    <Link href={productHref} className="cart-item-image" aria-label={item.productName || product?.name || copy.unitPrice}>
                      <Image
                        src={image}
                        alt={item.productName || product?.name || ""}
                        fill
                        sizes="(max-width: 639px) 80px, 112px"
                        className="object-contain p-2.5 sm:p-3"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-col">
                      <div className="flex items-start gap-3">
                        <div className="min-w-0 flex-1">
                          {product?.brand ? <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--cta)] sm:text-xs">{product.brand}</p> : null}
                          <Link href={productHref} className="mt-1 line-clamp-3 text-[15px] font-medium leading-[1.45] tracking-[-.01em] hover:text-[var(--cta)] sm:line-clamp-2 sm:text-base">
                            {item.productName || product?.name}
                          </Link>
                        </div>
                        <button type="button" onClick={() => removeItem(item.productId)} className="cart-remove-action" aria-label={`${copy.removeItem}: ${item.productName || product?.name}`}>
                          <Trash2 aria-hidden="true" size={18} strokeWidth={1.8} />
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 sm:mt-4">
                        <span className="text-[17px] font-semibold tracking-[-.02em] sm:text-lg">{formatPrice(item.unitPrice)}</span>
                        {originalPrice ? <span className="text-xs font-medium text-slate-400 line-through sm:text-[13px]">{formatPrice(originalPrice)}</span> : null}
                        <span className="text-xs text-[var(--product-muted)]">{copy.unitPrice}</span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                        <div className="cart-quantity-control" aria-label={copy.unitPrice}>
                          <button type="button" onClick={() => updateQuantity(item.productId, item.count - 1)} disabled={item.count <= 1} aria-label={`${copy.decreaseQuantity}: ${item.productName || product?.name}`}>
                            <Minus aria-hidden="true" size={15} />
                          </button>
                          <output aria-live="polite" aria-label={`${item.productName || product?.name}: ${item.count}`} className="tabular-nums">{item.count}</output>
                          <button type="button" onClick={() => updateQuantity(item.productId, item.count + 1)} disabled={item.count >= 99} aria-label={`${copy.increaseQuantity}: ${item.productName || product?.name}`}>
                            <Plus aria-hidden="true" size={15} />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] text-[var(--product-muted)] sm:text-xs">{copy.itemSubtotal}</p>
                          <p className="mt-0.5 text-base font-semibold tracking-[-.02em] sm:text-lg">{formatPrice(item.unitPrice * item.count)}</p>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="cart-summary-panel lg:sticky lg:top-28" aria-labelledby="cart-summary-title">
              <h2 id="cart-summary-title" className="text-xl font-semibold tracking-[-.025em]">{copy.summary}</h2>
              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex items-start justify-between gap-5"><dt className="text-[var(--product-muted)]">{copy.selectedItems}</dt><dd className="font-medium tabular-nums">{itemCount}</dd></div>
                <div className="flex items-start justify-between gap-5"><dt className="text-[var(--product-muted)]">{copy.productsSubtotal}</dt><dd className="font-medium tabular-nums">{formatPrice(productsSubtotal)}</dd></div>
                {discountTotal > 0 ? <div className="flex items-start justify-between gap-5"><dt className="text-[var(--product-muted)]">{copy.discount}</dt><dd className="font-medium text-emerald-700 tabular-nums">−{formatPrice(discountTotal)}</dd></div> : null}
                <div className="flex items-start justify-between gap-5"><dt className="text-[var(--product-muted)]">{copy.delivery}</dt><dd className="max-w-[10rem] text-right text-xs font-medium leading-5 text-[var(--product-muted)]">{copy.deliveryLater}</dd></div>
              </dl>
              <div className="mt-6 flex items-baseline justify-between gap-5 border-t border-slate-200 pt-5">
                <span className="text-sm font-semibold">{copy.itemsTotal}</span>
                <strong className="text-xl font-semibold tracking-[-.03em] tabular-nums sm:text-2xl">{formatPrice(total)}</strong>
              </div>
              <p className="mt-3 text-xs leading-5 text-[var(--product-muted)]">{copy.deliveryNote}</p>
              <Link href="/checkout" className="cart-primary-action mt-6 w-full">{copy.checkout}</Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
