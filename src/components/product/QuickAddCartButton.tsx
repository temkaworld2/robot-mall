"use client";

import { useEffect, useRef, useState } from "react";
import { useSetAtom } from "jotai";
import { useLocale } from "next-intl";
import { Check, ShoppingCart } from "lucide-react";
import { Link } from "@/i18n/routing";
import type { CatalogProduct } from "@/lib/catalog-products";
import { getSiteCopy } from "@/lib/site-copy";
import { cartDrawerOpenAtom, cartItemsAtom } from "@/store/cart.store";

type QuickAddCartButtonProps = {
  product: CatalogProduct;
};

export function QuickAddCartButton({ product }: QuickAddCartButtonProps) {
  const locale = useLocale();
  const copy = getSiteCopy(locale).common;
  const setCart = useSetAtom(cartItemsAtom);
  const setCartDrawerOpen = useSetAtom(cartDrawerOpenAtom);
  const [added, setAdded] = useState(false);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canQuickAdd = Boolean(product.unitPrice && product.inStock !== false);

  useEffect(() => () => {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
  }, []);

  if (!canQuickAdd) return null;

  if (product.requiresVariantSelection) {
    return (
      <Link
        href={product.linkHref}
        className="quick-add-cart-action"
        aria-label={copy.productDetail}
        title={copy.productDetail}
      >
        <ShoppingCart aria-hidden="true" size={21} strokeWidth={1.8} />
      </Link>
    );
  }

  function addToCart() {
    setCart((previous) => {
      const existing = previous.find((item) => item.productId === product._id);
      return existing
        ? previous.map((item) => item.productId === product._id ? { ...item, count: item.count + 1 } : item)
        : [...previous, {
            productId: product._id,
            productName: product.name,
            unitPrice: product.unitPrice || 0,
            count: 1,
            productImgUrl: product.attachment?.url,
          }];
    });
    setCartDrawerOpen(true);
    setAdded(true);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setAdded(false), 900);
  }

  return (
    <button
      type="button"
      className="quick-add-cart-action"
      data-added={added ? "true" : undefined}
      onClick={addToCart}
      aria-label={added ? copy.addedToCart : copy.addToCart}
      title={added ? copy.addedToCart : copy.addToCart}
    >
      {added
        ? <Check aria-hidden="true" size={21} strokeWidth={2} />
        : <ShoppingCart aria-hidden="true" size={21} strokeWidth={1.8} />}
    </button>
  );
}
