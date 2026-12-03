import { Link } from "@/i18n/routing";
import { getSiteCopy } from "@/lib/site-copy";

export default async function Page({ params }: PageProps<"/[locale]/support">) {
  const { locale } = await params;
  const t = getSiteCopy(locale).support;

  return (
    <div className="bg-background text-foreground">
      <section className="pudu-dark-surface mesh py-24">
        <div className="container">
          <p className="font-black text-cyan-300">{t.eyebrow}</p>
          <h1 className="mt-4 text-6xl font-black">{t.title}</h1>
          <p className="mt-6 max-w-3xl text-xl text-slate-300">{t.lead}</p>
        </div>
      </section>

      <section className="pudu-dark-surface section bg-[#07111F]">
        <div className="container">
          <h2 className="text-4xl font-black">{t.choose}</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-4">
            {t.cards.map((label) => (
              <div className="glass rounded-3xl p-6" key={label}>
                <b>{label}</b>
                <p className="mt-3 text-sm text-slate-400">{t.cardNote}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid gap-8 md:grid-cols-2">
          <div>
            <p className="text-cyan-300">{t.faq}</p>
            <h2 className="text-4xl font-black">{t.faqTitle}</h2>
          </div>
          <div className="space-y-3">
            {t.questions.map((question, index) => (
              <details key={question} open={index === 0} className="glass rounded-2xl p-5">
                <summary className="cursor-pointer font-bold">{question}</summary>
                <p className="mt-3 text-slate-400">{t.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-[#EAF1FF] text-slate-950">
        <div className="container">
          <h2 className="text-4xl font-black">{t.docsTitle}</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {t.docs.map((label) => (
              <div className="rounded-2xl bg-white p-5 font-bold" key={label}>
                {label}
                <span className="float-right rounded-full bg-slate-100 px-3 py-1 text-sm">{getSiteCopy(locale).common.download}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container rounded-[2rem] border border-white/10 bg-white/[.06] p-8 md:p-10">
          <h2 className="text-4xl font-black">{t.cta}</h2>
          <p className="mt-4 max-w-2xl text-slate-300">{t.ctaLead}</p>
          <Link href="/contact" className="btn btn-primary mt-6 inline-flex">{t.ctaButton}</Link>
        </div>
      </section>
    </div>
  );
}
