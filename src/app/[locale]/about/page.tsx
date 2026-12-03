import type { Metadata } from "next";
import { BadgeCheck, Cpu, Headphones } from "lucide-react";
import Image from "@/components/common/Image";
import { Link } from "@/i18n/routing";
import { getSiteCopy } from "@/lib/site-copy";

const brands = ["Mamibot", "Bissell", "iRobot", "Keina", "Tohome", "Tymo", "Aurzen"];
const whyIcons = [BadgeCheck, Cpu, Headphones];

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  const current = getSiteCopy(locale).about;
  return {
    title: `${current.title} | ${current.whoTitle}`,
    description: current.heroLead,
  };
}

export default async function Page({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  const t = getSiteCopy(locale).about;

  return (
    <main className="about-premium">
      <section id="about-hero" data-scroll-section data-scroll-theme="light" className="about-premium-section about-premium-hero">
        <div className="container about-premium-hero-grid">
          <div className="about-premium-reveal about-premium-hero-copy">
            <p className="about-premium-eyebrow">{t.eyebrow}</p>
            <h1 className="about-premium-hero-title">{t.title}</h1>
            <p className="about-premium-slogan">“{t.slogan}”</p>
            <p className="about-premium-lead">{t.heroLead}</p>
          </div>
          <div className="about-premium-reveal about-premium-hero-media">
            <Image
              src="/images/featured/bellabot-pro.webp"
              alt={`${t.title} — ${t.smartLiving}`}
              fill
              priority
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="about-premium-hero-image"
            />
          </div>
        </div>
      </section>

      <section id="about-who" data-scroll-section data-scroll-theme="light" className="about-premium-section about-premium-who">
        <div className="container about-premium-who-grid">
          <div className="about-premium-reveal about-premium-copy-column">
            <p className="about-premium-eyebrow">{t.whoKicker}</p>
            <h2 className="about-premium-heading">{t.whoTitle}</h2>
            <p className="about-premium-body">{t.whoBody}</p>
            <p className="about-premium-note">{t.whoNote}</p>
          </div>
          <div className="about-premium-reveal about-premium-product-media">
            <Image
              src="/images/featured/roomba-max-775.jpg"
              alt={t.smartLiving}
              fill
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="about-premium-product-image"
            />
          </div>
        </div>
      </section>

      <section id="about-brands" data-scroll-section data-scroll-theme="light" className="about-premium-section about-premium-brands">
        <div className="container">
          <div className="about-premium-reveal about-premium-section-intro">
            <div>
              <p className="about-premium-eyebrow">{t.distributor}</p>
              <h2 className="about-premium-heading">{t.brandsTitle}</h2>
            </div>
            <p className="about-premium-body">{t.brandsLead}</p>
          </div>
          <div className="about-premium-brand-grid">
            {brands.map((brand) => (
              <div key={brand} className="about-premium-reveal about-premium-brand">
                <span>{brand}</span>
                <small>{t.globalBrand}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about-mission" data-scroll-section data-scroll-theme="light" className="about-premium-section about-premium-mission">
        <div className="container about-premium-mission-grid">
          {[
            [t.missionTitle, t.mission],
            [t.visionTitle, t.vision],
          ].map(([title, body], index) => (
            <article key={title} className="about-premium-reveal about-premium-statement">
              <span className="about-premium-statement-number">0{index + 1}</span>
              <h2>{title}</h2>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="about-values" data-scroll-section data-scroll-theme="light" className="about-premium-section about-premium-values">
        <div className="container">
          <div className="about-premium-reveal about-premium-section-heading">
            <p className="about-premium-eyebrow">{t.culture}</p>
            <h2 className="about-premium-heading">{t.valuesTitle}</h2>
          </div>
          <div className="about-premium-values-grid">
            {t.values.map(([title, body], index) => (
              <article key={title} className="about-premium-reveal about-premium-value">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about-why" data-scroll-section data-scroll-theme="light" className="about-premium-section about-premium-why">
        <div className="container">
          <div className="about-premium-reveal about-premium-why-intro">
            <p className="about-premium-eyebrow">{t.commitment}</p>
            <h2 className="about-premium-heading">{t.whyTitle}</h2>
            <p className="about-premium-body">{t.whyLead}</p>
          </div>
          <div className="about-premium-why-grid">
            {t.why.map(([title, body], index) => {
              const Icon = whyIcons[index];
              return (
                <article key={title} className="about-premium-reveal about-premium-reason">
                  <Icon aria-hidden="true" size={23} strokeWidth={1.7} />
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="about-cta" data-scroll-section data-scroll-theme="light" className="about-premium-section about-premium-cta-section">
        <div className="container">
          <div className="about-premium-reveal about-premium-cta">
            <div>
              <p className="about-premium-eyebrow">{t.title}</p>
              <h2>{t.smartLiving}</h2>
            </div>
            <div className="about-premium-cta-actions">
              <Link href="/products" className="about-premium-button about-premium-button-primary">{t.products}</Link>
              <Link href="/contact" className="about-premium-button about-premium-button-secondary">{t.contact}</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
