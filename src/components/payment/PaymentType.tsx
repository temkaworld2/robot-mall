"use client";

import { Check } from "lucide-react";
import { useAtom } from "jotai";
import { useLocale } from "next-intl";
import { getSiteCopy } from "@/lib/site-copy";
import { selectedPaymentAtom } from "@/store/payment.store";
import type { IPayment } from "@/types/commerce";

type PaymentTypeProps = {
  payments: IPayment[];
  loading?: boolean;
};

export function PaymentType({ payments, loading = false }: PaymentTypeProps) {
  const [selected, setSelected] = useAtom(selectedPaymentAtom);
  const copy = getSiteCopy(useLocale()).checkoutPage;

  if (loading) {
    return <p className="text-sm text-[var(--product-muted)]">{copy.paymentLoading}</p>;
  }

  if (!payments.length) {
    return <p className="text-sm leading-6 text-[var(--product-muted)]">{copy.paymentUnavailable}</p>;
  }

  return (
    <div className="grid gap-2.5" role="radiogroup" aria-label={copy.paymentTitle}>
      {payments.map((payment) => {
        const isSelected = selected?._id === payment._id;
        return (
          <button
            key={payment._id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => setSelected(payment)}
            className="checkout-payment-option"
            data-selected={isSelected ? "true" : undefined}
          >
            <span>{payment.name}</span>
            <span className="checkout-payment-check" aria-hidden="true">
              {isSelected ? <Check size={14} strokeWidth={2.4} /> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
