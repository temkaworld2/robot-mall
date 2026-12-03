import { FaqAccordion } from "@/components/home/FaqAccordion";
import { getSiteCopy } from "@/lib/site-copy";

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const { locale } = await params;
  const faq = getSiteCopy(locale).home.faq;

  return (
    <main className="bg-white pt-28 text-foreground md:pt-32">
      <section id="faq-content" data-scroll-section data-scroll-theme="light" className="section pt-10">
        <div className="mx-auto w-[calc(100%-2.5rem)] max-w-[1000px] text-center">
          <p className="text-sm font-bold uppercase tracking-[.14em] text-primary">FAQ</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-.04em] md:text-6xl">{faq.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-500 md:text-lg">{faq.description}</p>
          <div className="mt-12 w-full text-left"><FaqAccordion items={faq.items} /></div>
        </div>
      </section>
    </main>
  );
}
