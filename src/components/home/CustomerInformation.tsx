"use client";

import { ChevronDown, CreditCard, ShieldCheck, Truck } from "lucide-react";
import { useState } from "react";

type CustomerInformationItem = {
  key: string;
  title: string;
  summary: string;
  details: readonly string[];
};

type CustomerInformationProps = {
  copy: {
    title: string;
    subtitle: string;
    expand: string;
    collapse: string;
    items: readonly CustomerInformationItem[];
  };
};

const informationIcons = [Truck, CreditCard, ShieldCheck] as const;

export function CustomerInformation({ copy }: CustomerInformationProps) {
  const [openItems, setOpenItems] = useState<string[]>([]);

  function toggleItem(key: string) {
    setOpenItems((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
  }

  return (
    <section className="customer-information-section" aria-labelledby="customer-information-heading">
      <div className="container">
        <header className="mx-auto max-w-2xl text-center">
          <h2 id="customer-information-heading" className="text-[1.75rem] font-semibold leading-[1.2] tracking-[-.035em] text-[var(--product-text)] sm:text-[2.125rem]">
            {copy.title}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--product-muted)] sm:text-base">{copy.subtitle}</p>
        </header>

        <div className="customer-information-grid">
          {copy.items.map((item, index) => {
            const Icon = informationIcons[index] ?? ShieldCheck;
            const open = openItems.includes(item.key);
            const detailsId = `customer-information-${item.key}`;

            return (
              <article key={item.key} className="customer-information-card" data-open={open ? "true" : "false"}>
                <div className="customer-information-icon" aria-hidden="true"><Icon size={21} strokeWidth={1.8} /></div>
                <h3 className="mt-5 text-lg font-semibold tracking-[-.02em] text-[var(--product-text)]">{item.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--product-muted)]">{item.summary}</p>

                <div id={detailsId} className="customer-information-details" aria-hidden={!open}>
                  <div className="overflow-hidden">
                    <ul className="customer-information-list">
                      {item.details.map((detail) => <li key={detail}>{detail}</li>)}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  className="customer-information-toggle"
                  aria-expanded={open}
                  aria-controls={detailsId}
                  onClick={() => toggleItem(item.key)}
                >
                  <span>{open ? copy.collapse : copy.expand}</span>
                  <ChevronDown aria-hidden="true" size={17} />
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
