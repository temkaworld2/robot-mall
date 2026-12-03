"use client";

import { Armchair, ArrowUpRight, Projector, Wrench } from "lucide-react";
import Image from "@/components/common/Image";
import { Link } from "@/i18n/routing";
import { useEffect, useRef, useState } from "react";

type FeaturedCategoryCopy = {
  title: string;
  description: string;
  cta: string;
  href: string;
};

type FeaturedProductsProps = {
  products: readonly FeaturedCategoryCopy[];
};

const featuredCategoryMedia = [
  {
    image: "/images/featured/roomba-max-775.jpg",
    alt: "Home cleaning equipment",
    position: "object-center",
  },
  {
    icon: Armchair,
  },
  {
    icon: Projector,
  },
  {
    icon: Wrench,
  },
] as const;

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [animationReady, setAnimationReady] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.17 }
    );

    observer.observe(section);
    setAnimationReady(true);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="home-featured-products"
      ref={sectionRef}
      data-scroll-section
      data-scroll-theme="dark"
      aria-label="Featured products"
      className="featured-products bg-white p-4 sm:p-5"
      data-animation-ready={animationReady ? "true" : undefined}
      data-revealed={revealed ? "true" : undefined}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        {featuredCategoryMedia.map((media, index) => {
          const copy = products[index];

          if (!copy) return null;

          return (
            <Link
              key={copy.href}
              href={copy.href}
              className="featured-product-reveal group relative isolate block w-full min-w-0 max-w-full aspect-[16/10] min-h-[300px] overflow-hidden bg-slate-950 sm:min-h-[360px]"
              aria-label={`${copy.title} — ${copy.cta}`}
            >
              {"image" in media ? (
                <Image
                  src={media.image}
                  alt={media.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className={`object-cover ${media.position} transition-transform duration-[400ms] ease-out group-hover:scale-[1.04] motion-reduce:transition-none`}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-[var(--blue-deep)] text-[var(--blue-light)]" aria-hidden="true">
                  <media.icon size={96} strokeWidth={1} />
                </div>
              )}
              <div className="featured-product-scrim absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-slate-950/5" />
              <div className="absolute inset-x-5 bottom-6 z-10 sm:inset-x-8 sm:bottom-8">
                <h2 className="featured-product-title text-[1.625rem] font-semibold leading-[1.2] tracking-[-.03em] transition-transform duration-[400ms] ease-out group-hover:-translate-y-[5px] motion-reduce:transition-none sm:text-[2rem] lg:text-[2.5rem]">
                  {copy.title}
                </h2>
                <p className="mt-2.5 max-w-md text-sm font-normal leading-[1.5] text-white/80 sm:text-base">{copy.description}</p>
                <span className="featured-product-cta mt-3.5 inline-flex items-center gap-2 text-[15px] font-semibold leading-5">
                  {copy.cta}
                  <ArrowUpRight className="transition-transform duration-[400ms] ease-out group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" size={17} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
