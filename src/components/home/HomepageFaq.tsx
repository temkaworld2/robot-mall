"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/routing";
import { FaqCategoryId, mamibotFaqCategories, mamibotFaqItems } from "@/data/mamibot-faq";

const sectionCopy = {
  mn: {
    label: "FAQ",
    title: "Түгээмэл асуултууд",
    subtitle: "Танд хэрэгтэй мэдээллийг эндээс аваарай.",
    help: "Асуултынхаа хариултыг олсонгүй юу?",
    contact: "Бидэнтэй холбогдох",
    tabsLabel: "Түгээмэл асуултын ангилал",
  },
  en: {
    label: "FAQ",
    title: "Frequently Asked Questions",
    subtitle: "Find the information you need here.",
    help: "Couldn’t find the answer to your question?",
    contact: "Contact us",
    tabsLabel: "FAQ categories",
  },
} as const;

export function HomepageFaq({ locale }: { locale: string }) {
  const language = locale === "mn" ? "mn" : "en";
  const t = sectionCopy[language];
  const [category, setCategory] = useState<FaqCategoryId>("product");
  const [openSlug, setOpenSlug] = useState<string | null>(mamibotFaqItems[0].slug);
  const visibleItems = useMemo(() => mamibotFaqItems.filter((item) => item.category === category), [category]);

  function selectCategory(nextCategory: FaqCategoryId) {
    setCategory(nextCategory);
    setOpenSlug(mamibotFaqItems.find((item) => item.category === nextCategory)?.slug ?? null);
  }

  return (
    <section id="home-faq" data-scroll-section data-scroll-theme="light" className="home-faq-premium" aria-labelledby="home-faq-heading">
      <div className="container home-faq-premium-grid">
        <div className="home-faq-premium-intro">
          <p className="home-faq-premium-label">{t.label}</p>
          <h2 id="home-faq-heading">{t.title}</h2>
          <p>{t.subtitle}</p>
          <div className="home-faq-premium-help">
            <span>{t.help}</span>
            <Link href="/contact">{t.contact}</Link>
          </div>
        </div>

        <div className="home-faq-premium-content">
          <div className="home-faq-premium-tabs" role="tablist" aria-label={t.tabsLabel}>
            {mamibotFaqCategories.map((item) => {
              const active = category === item.id;
              const count = mamibotFaqItems.filter((faq) => faq.category === item.id).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`faq-tab-${item.id}`}
                  aria-selected={active}
                  aria-controls="home-faq-panel"
                  className="home-faq-premium-tab"
                  data-active={active ? "true" : undefined}
                  onClick={() => selectCategory(item.id)}
                >
                  <span>{item[language]}</span>
                  <small>{count}</small>
                </button>
              );
            })}
          </div>

          <div id="home-faq-panel" className="home-faq-premium-list" role="tabpanel" aria-labelledby={`faq-tab-${category}`}>
            {visibleItems.map((item) => {
              const isOpen = openSlug === item.slug;
              const answerId = `home-faq-${item.slug}-answer`;
              return (
                <article key={item.slug} className="home-faq-premium-item" data-open={isOpen ? "true" : undefined}>
                  <h3>
                    <button
                      type="button"
                      className="home-faq-premium-trigger"
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      onClick={() => setOpenSlug(isOpen ? null : item.slug)}
                    >
                      <span>{item.question}</span>
                      <i className="home-faq-premium-icon" aria-hidden="true" />
                    </button>
                  </h3>
                  <div id={answerId} className="home-faq-premium-answer" aria-hidden={!isOpen}>
                    <div><p>{item.answer}</p></div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="home-faq-premium-mobile-help">
            <span>{t.help}</span>
            <Link href="/contact">{t.contact}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
