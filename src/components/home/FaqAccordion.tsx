"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

export type FaqItem = {
  slug: string;
  question: string;
  answer: string;
  image: string;
};

type FaqAccordionProps = {
  items: ReadonlyArray<FaqItem>;
};

function indexFromHash(items: ReadonlyArray<FaqItem>) {
  const slug = window.location.hash.slice(1);
  const index = items.findIndex((item) => item.slug === slug);
  return index >= 0 ? index : 0;
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    function syncHash() {
      const index = indexFromHash(items);
      setOpenIndex(index);
      const item = items[index];
      if (!item || !window.location.hash) return;

      window.requestAnimationFrame(() => {
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById(item.slug)?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      });
    }

    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [items]);

  return (
    <div className="faq-page-accordion border-t border-border">
      {items.map((item, index) => {
        const isOpen = openIndex === index;

        return (
          <article id={item.slug} key={item.slug} className={`faq-accordion-item scroll-mt-28 ${isOpen ? "faq-accordion-item-open" : ""}`}>
            <h2>
              <button
                type="button"
                className="faq-accordion-trigger"
                aria-expanded={isOpen}
                aria-controls={`${item.slug}-answer`}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
              >
                <span>{item.question}</span>
                <ChevronDown className={`shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} size={22} />
              </button>
            </h2>
            <div id={`${item.slug}-answer`} className={`faq-accordion-answer ${isOpen ? "faq-accordion-answer-open" : ""}`}>
              <div><p>{item.answer}</p></div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
