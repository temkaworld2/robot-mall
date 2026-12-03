import { HeroCarousel } from "@/components/HeroCarousel";
import { ClipboardCheck, ClipboardList, PackageCheck, ShoppingCart, Truck } from "lucide-react";
import type { SVGProps } from "react";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { FeaturedEquipmentCatalog } from "@/components/home/FeaturedEquipmentCatalog";
import { HomepageFaq } from "@/components/home/HomepageFaq";
import { CustomerInformation } from "@/components/home/CustomerInformation";
import { HomepageBlog } from "@/components/home/HomepageBlog";
import { getCatalogProducts } from "@/lib/catalog-products";
import { getSiteCopy } from "@/lib/site-copy";

const processIcons = [
  { defaultIcon: ShoppingCart, hoverIcon: ShoppingCartCheckIcon },
  { defaultIcon: ClipboardList, hoverIcon: ClipboardCheck },
  { defaultIcon: Truck, hoverIcon: PackageCheck },
] as const;

function ShoppingCartCheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} data-icon="shopping-cart-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="20" r="1" />
      <circle cx="19" cy="20" r="1" />
      <path d="M3 3h2l2.4 10.2a2 2 0 0 0 2 1.55H18a2 2 0 0 0 1.9-1.38L21 10H7" />
      <path d="m14.5 5.5 2 2 4-4" strokeWidth="2.2" />
    </svg>
  );
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = getSiteCopy(locale);
  const products = getCatalogProducts(locale);

  return (
    <>
      <HeroCarousel />
      <FeaturedProducts products={t.home.featuredProducts} />

      <FeaturedEquipmentCatalog
        title={t.home.catalogTitle}
        discountedTitle={t.home.discountedTitle}
        accessoriesTitle={t.home.accessoriesTitle}
        tabs={t.home.showcaseTabs}
        products={products}
      />

      <section id="home-process" data-scroll-section data-scroll-theme="light" className="bg-white py-12 sm:py-14 lg:py-16">
        <div className="container">
          <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--cta)] sm:text-sm">
              {t.home.processHeading.eyebrow}
            </p>
            <h2 className="mt-3 text-[1.75rem] font-semibold leading-[1.2] tracking-[-0.03em] text-slate-950 sm:text-[2.125rem]">
              {t.home.processHeading.title}
            </h2>
            <p className="mt-3 text-[15px] leading-6 text-slate-500 sm:text-base">
              {t.home.processHeading.subtitle}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {t.home.steps.map((step, index) => {
              const { defaultIcon: DefaultIcon, hoverIcon: HoverIcon } = processIcons[index];

              return (
                <div key={step.title} tabIndex={0} className="process-card group rounded-[1.25rem] border border-slate-200 bg-[#F7F7F7] p-8 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_18px_45px_rgba(15,23,42,.08)]">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold text-slate-500">0{index + 1}</p>
                    <span className="process-card-icon" aria-hidden="true">
                      <DefaultIcon className="process-card-icon-default" strokeWidth={1.8} />
                      <HoverIcon className="process-card-icon-hover" strokeWidth={1.8} />
                    </span>
                  </div>
                  <h3 className="mt-3 text-2xl font-semibold tracking-[-.03em] text-slate-950">{step.title}</h3>
                  <p className="mt-3 text-slate-400">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <HomepageFaq locale={locale} />
      <CustomerInformation copy={t.home.customerInfo} />
      <HomepageBlog locale={locale} />
    </>
  );
}
