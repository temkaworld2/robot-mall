"use client";

import { FormEvent, useMemo, useState } from "react";
import { useAtomValue } from "jotai";
import { useLocale } from "next-intl";
import { ShoppingBag } from "lucide-react";
import Image from "@/components/common/Image";
import { PaymentType } from "@/components/payment/PaymentType";
import { Input } from "@/components/ui/input";
import { useOrderCUD } from "@/hooks/order";
import { usePayments } from "@/hooks/payment";
import { Link, useRouter } from "@/i18n/routing";
import { getCatalogProducts } from "@/lib/catalog-products";
import { getSiteCopy } from "@/lib/site-copy";
import { formatPrice } from "@/lib/utils";
import { currentUserAtom } from "@/store/auth.store";
import { cartItemsAtom, cartTotalAtom } from "@/store/cart.store";

type CheckoutForm = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  description: string;
};

const initialForm: CheckoutForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  description: "",
};

export default function CheckoutPage() {
  const locale = useLocale();
  const copy = getSiteCopy(locale).checkoutPage;
  const router = useRouter();
  const items = useAtomValue(cartItemsAtom);
  const total = useAtomValue(cartTotalAtom);
  const user = useAtomValue(currentUserAtom);
  const { createOrder, loading: orderLoading } = useOrderCUD();
  const { payments, loading: paymentsLoading } = usePayments();
  const [form, setForm] = useState<CheckoutForm>(initialForm);
  const [orderError, setOrderError] = useState("");
  const productsById = useMemo(
    () => new Map(getCatalogProducts(locale).map((product) => [product._id, product])),
    [locale]
  );

  const discountTotal = items.reduce((sum, item) => {
    const product = productsById.get(item.productId);
    if (!product?.originalPrice || product.unitPrice !== item.unitPrice || product.originalPrice <= item.unitPrice) return sum;
    return sum + (product.originalPrice - item.unitPrice) * item.count;
  }, 0);
  const subtotal = total + discountTotal;

  function updateField(field: keyof CheckoutForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOrderError("");
    try {
      const result = await createOrder({
        items: items.map((item) => ({ productId: item.productId, count: item.count, unitPrice: item.unitPrice })),
        totalAmount: total,
        type: "delivery",
        customerId: user?._id,
        customerType: user ? "customer" : "visitor",
        deliveryInfo: form,
      });
      if (result.success) router.push("/verify");
      else setOrderError(copy.orderError);
    } catch {
      setOrderError(copy.orderError);
    }
  }

  if (!items.length) {
    return (
      <div className="checkout-page-bg min-h-[70vh] py-12 sm:py-16 lg:py-20">
        <section className="checkout-empty-state mx-auto" aria-labelledby="checkout-empty-title">
          <span className="checkout-empty-icon" aria-hidden="true"><ShoppingBag size={30} strokeWidth={1.5} /></span>
          <h1 id="checkout-empty-title" className="mt-5 text-2xl font-semibold tracking-[-.03em] text-[var(--product-text)]">{copy.emptyTitle}</h1>
          <p className="mt-2 max-w-md text-center text-sm leading-6 text-[var(--product-muted)]">{copy.emptyDescription}</p>
          <Link href="/products" className="checkout-primary-button mt-6 px-6">{copy.browseProducts}</Link>
        </section>
      </div>
    );
  }

  return (
    <main className="checkout-page-bg text-[var(--product-text)]">
      <form onSubmit={submit} className="mx-auto grid w-full max-w-[80rem] items-start gap-6 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[minmax(0,1.12fr)_minmax(22rem,.88fr)] lg:gap-8 lg:px-8 lg:py-14">
        <div className="min-w-0">
          <header className="mb-7 sm:mb-8">
            <h1 className="text-[1.75rem] font-semibold leading-tight tracking-[-.035em] sm:text-[2.125rem]">{copy.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--product-muted)] sm:text-[15px]">{copy.intro}</p>
          </header>

          <div className="grid gap-5">
            <section className="checkout-card" aria-labelledby="checkout-contact-title">
              <h2 id="checkout-contact-title" className="checkout-section-title">{copy.contactTitle}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="checkout-field">
                  <span>{copy.firstName}</span>
                  <Input required autoComplete="given-name" value={form.firstName} onChange={(event) => updateField("firstName", event.target.value)} className="checkout-input" />
                </label>
                <label className="checkout-field">
                  <span>{copy.lastName}</span>
                  <Input required autoComplete="family-name" value={form.lastName} onChange={(event) => updateField("lastName", event.target.value)} className="checkout-input" />
                </label>
                <label className="checkout-field">
                  <span>{copy.email}</span>
                  <Input required type="email" autoComplete="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} className="checkout-input" />
                </label>
                <label className="checkout-field">
                  <span>{copy.phone}</span>
                  <Input required type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} className="checkout-input" />
                </label>
              </div>
            </section>

            <section className="checkout-card" aria-labelledby="checkout-delivery-title">
              <h2 id="checkout-delivery-title" className="checkout-section-title">{copy.deliveryTitle}</h2>
              <div className="mt-5 grid gap-4">
                <label className="checkout-field">
                  <span>{copy.address}</span>
                  <Input required autoComplete="street-address" value={form.address} onChange={(event) => updateField("address", event.target.value)} className="checkout-input" />
                </label>
                <label className="checkout-field">
                  <span className="flex items-center justify-between gap-3"><span>{copy.description}</span><small>{copy.optional}</small></span>
                  <textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} className="checkout-textarea" rows={3} />
                </label>
              </div>
            </section>

            <section className="checkout-card" aria-labelledby="checkout-payment-title">
              <h2 id="checkout-payment-title" className="checkout-section-title">{copy.paymentTitle}</h2>
              <div className="mt-5"><PaymentType payments={payments} loading={paymentsLoading} /></div>
            </section>
          </div>
        </div>

        <aside className="checkout-summary-card lg:sticky lg:top-28" aria-labelledby="checkout-summary-title">
          <h2 id="checkout-summary-title" className="text-xl font-semibold tracking-[-.025em] sm:text-[1.35rem]">{copy.orderSummary}</h2>

          <div className="checkout-summary-items">
            {items.map((item) => {
              const product = productsById.get(item.productId);
              const productName = item.productName || item.name || product?.name || "";
              const productImage = item.productImgUrl || item.imageUrl || product?.attachment?.url;
              return (
                <article key={item.productId} className="checkout-summary-item">
                  <div className="checkout-summary-image">
                    {productImage ? <Image src={productImage} alt={productName} fill sizes="72px" className="object-contain p-2" /> : <ShoppingBag aria-hidden="true" size={22} strokeWidth={1.5} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium leading-5">{productName}</p>
                    <p className="mt-1 text-xs text-[var(--product-muted)]">{copy.quantity}: {item.count}</p>
                  </div>
                  <strong className="text-right text-sm font-semibold tabular-nums">{formatPrice(item.unitPrice * item.count)}</strong>
                </article>
              );
            })}
          </div>

          <dl className="checkout-totals">
            <div><dt>{copy.subtotal}</dt><dd>{formatPrice(subtotal)}</dd></div>
            {discountTotal > 0 ? <div><dt>{copy.discount}</dt><dd className="text-emerald-700">−{formatPrice(discountTotal)}</dd></div> : null}
            <div><dt>{copy.delivery}</dt><dd className="max-w-[11rem] text-right text-xs leading-5">{copy.deliveryPending}</dd></div>
            <div className="checkout-final-total"><dt>{copy.total}</dt><dd>{formatPrice(total)}</dd></div>
          </dl>

          {orderError ? <p role="alert" className="mt-4 text-sm leading-5 text-[var(--destructive)]">{orderError}</p> : null}
          <button type="submit" disabled={orderLoading} className="checkout-primary-button mt-5 w-full">
            {orderLoading ? copy.submitting : copy.submit}
          </button>
        </aside>
      </form>
    </main>
  );
}
