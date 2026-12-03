"use client";

import { useEffect, useMemo, useRef } from "react";
import { useAtom, useAtomValue } from "jotai";
import { useLocale } from "next-intl";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Image from "@/components/common/Image";
import { Link } from "@/i18n/routing";
import { getCatalogProducts } from "@/lib/catalog-products";
import { getSiteCopy } from "@/lib/site-copy";
import { formatPrice } from "@/lib/utils";
import { cartCountAtom, cartDrawerOpenAtom, cartItemsAtom, cartTotalAtom } from "@/store/cart.store";

export default function CartDrawer() {
  const locale = useLocale();
  const copy = getSiteCopy(locale).cartDrawer;
  const [open, setOpen] = useAtom(cartDrawerOpenAtom);
  const [items, setItems] = useAtom(cartItemsAtom);
  const itemCount = useAtomValue(cartCountAtom);
  const total = useAtomValue(cartTotalAtom);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const productsById = useMemo(
    () => new Map(getCatalogProducts(locale).map((product) => [product._id, product])),
    [locale]
  );

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, setOpen]);

  function updateQuantity(productId: string, nextQuantity: number) {
    const quantity = Math.min(99, Math.max(1, nextQuantity));
    setItems((previous) => previous.map((item) => item.productId === productId ? { ...item, count: quantity } : item));
  }

  function removeItem(productId: string) {
    setItems((previous) => previous.filter((item) => item.productId !== productId));
  }

  return (
    <div className="cart-drawer-root" data-open={open ? "true" : "false"} aria-hidden={!open}>
      <button
        type="button"
        className="cart-drawer-overlay"
        aria-label={copy.close}
        tabIndex={open ? 0 : -1}
        onClick={() => setOpen(false)}
      />

      <aside
        className="cart-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        inert={open ? undefined : true}
      >
        <header className="cart-drawer-header">
          <div className="min-w-0">
            <h2 id="cart-drawer-title" className="text-xl font-semibold tracking-[-.025em] text-[var(--product-text)] sm:text-2xl">
              {copy.title}
            </h2>
            <p className="mt-1 text-xs text-[var(--product-muted)]">{itemCount} {copy.itemCount}</p>
          </div>
          <div className="flex items-center gap-2">
            {items.length ? (
              <button type="button" className="cart-drawer-clear" onClick={() => setItems([])}>
                {copy.clear}
              </button>
            ) : null}
            <button ref={closeButtonRef} type="button" className="cart-drawer-close" onClick={() => setOpen(false)} aria-label={copy.close}>
              <X aria-hidden="true" size={22} strokeWidth={1.8} />
            </button>
          </div>
        </header>

        {items.length ? (
          <>
            <div className="cart-drawer-list">
              {items.map((item) => {
                const product = productsById.get(item.productId);
                const productName = item.productName || item.name || product?.name || "";
                const productImage = item.productImgUrl || item.imageUrl || product?.attachment?.url;

                return (
                  <article key={item.productId} className="cart-drawer-item">
                    <Link href={`/products/${item.productId}`} className="cart-drawer-item-image" onClick={() => setOpen(false)} aria-label={productName}>
                      {productImage ? (
                        <Image src={productImage} alt={productName} fill sizes="76px" className="object-contain p-2" />
                      ) : (
                        <ShoppingBag aria-hidden="true" size={24} strokeWidth={1.5} />
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-2">
                        <Link href={`/products/${item.productId}`} className="line-clamp-2 flex-1 text-sm font-medium leading-5 text-[var(--product-text)] hover:text-[var(--cta)]" onClick={() => setOpen(false)}>
                          {productName}
                        </Link>
                        <button type="button" className="cart-drawer-remove" onClick={() => removeItem(item.productId)} aria-label={`${copy.removeItem}: ${productName}`}>
                          <Trash2 aria-hidden="true" size={17} strokeWidth={1.7} />
                        </button>
                      </div>

                      <p className="mt-2 text-sm font-semibold tracking-[-.01em] text-[var(--product-text)]">{formatPrice(item.unitPrice)}</p>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="cart-drawer-quantity">
                          <button type="button" onClick={() => updateQuantity(item.productId, item.count - 1)} disabled={item.count <= 1} aria-label={`${copy.decreaseQuantity}: ${productName}`}>
                            <Minus aria-hidden="true" size={13} />
                          </button>
                          <output aria-live="polite" aria-label={`${productName}: ${item.count}`}>{item.count}</output>
                          <button type="button" onClick={() => updateQuantity(item.productId, item.count + 1)} disabled={item.count >= 99} aria-label={`${copy.increaseQuantity}: ${productName}`}>
                            <Plus aria-hidden="true" size={13} />
                          </button>
                        </div>
                        <strong className="text-sm font-semibold tabular-nums text-[var(--product-text)]">{formatPrice(item.unitPrice * item.count)}</strong>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <footer className="cart-drawer-footer">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm font-medium text-[var(--product-muted)]">{copy.total}</span>
                <strong className="text-xl font-semibold tracking-[-.025em] tabular-nums text-[var(--product-text)]">{formatPrice(total)}</strong>
              </div>
              <Link href="/checkout" className="cart-drawer-checkout" onClick={() => setOpen(false)}>
                {copy.checkout}
              </Link>
            </footer>
          </>
        ) : (
          <div className="cart-drawer-empty">
            <span className="cart-drawer-empty-icon" aria-hidden="true"><ShoppingBag size={28} strokeWidth={1.5} /></span>
            <h3 className="mt-5 text-lg font-semibold tracking-[-.02em] text-[var(--product-text)]">{copy.emptyTitle}</h3>
            <p className="mt-2 max-w-xs text-center text-sm leading-6 text-[var(--product-muted)]">{copy.emptyDescription}</p>
            <Link href="/products" className="cart-drawer-browse" onClick={() => setOpen(false)}>{copy.browseProducts}</Link>
          </div>
        )}
      </aside>
    </div>
  );
}
