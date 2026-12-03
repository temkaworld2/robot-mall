"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useLocale } from "next-intl";
import Image from "@/components/common/Image";
import { Link } from "@/i18n/routing";
import { getSiteCopy } from "@/lib/site-copy";

type FooterLinkProps = {
  href: string;
  label: string;
};

function FooterLink({ href, label }: FooterLinkProps) {
  return (
    <Link className="footer-link" href={href}>
      <span>{label}</span>
      <ArrowUpRight aria-hidden="true" size={14} strokeWidth={1.8} />
    </Link>
  );
}

export default function Footer() {
  const t = getSiteCopy(useLocale());
  const contactDetails = t.contact.details.filter((detail) => (detail.type === "phone" || detail.type === "email") && detail.value);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="footer-theme">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo-wrap">
              <Image src="/robotmall-logo-footer.png" alt="ROBOT MALL" width={7084} height={1256} className="h-7 w-[160px] object-contain" />
            </div>
            <h2 className="sr-only">{t.footer.title}</h2>
            <p>{t.footer.lead}</p>
          </div>

          <div className="footer-column">
            <h3>{t.footer.products}</h3>
            <div className="footer-link-list">
              <FooterLink href="/products" label={t.footer.featuredProducts} />
              <FooterLink href="/products" label={t.footer.catalog} />
            </div>
          </div>

          <div className="footer-column">
            <h3>{t.footer.services}</h3>
            <div className="footer-link-list">
              <FooterLink href="/preorder" label={t.footer.cleaningServices} />
              <FooterLink href="/faq" label={t.footer.faq} />
            </div>
          </div>

          <div className="footer-column">
            <h3>{t.footer.contact}</h3>
            <div className="footer-contact-list">
              {contactDetails.map((detail) => (
                <a key={detail.type} className="footer-link" href={detail.href}>
                  <span className="footer-contact-label">{detail.type === "phone" ? t.footer.phone : t.footer.email}</span>
                  <span>{detail.value}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>{t.footer.copyright}</p>
          <button type="button" className="footer-back-to-top" aria-label={t.footer.backToTop} onClick={scrollToTop}>
            <span>{t.footer.backToTop}</span>
            <ArrowUp aria-hidden="true" size={16} strokeWidth={2} />
          </button>
        </div>
      </div>
    </footer>
  );
}
