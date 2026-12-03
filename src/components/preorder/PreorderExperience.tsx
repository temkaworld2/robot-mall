"use client";

import { Search, Check, Minus, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import Image from "@/components/common/Image";
import { formatPrice } from "@/lib/utils";
import { getPreorderCopy, preorderCategoryLabels, type PreorderLocale } from "@/lib/preorder-copy";
import type { CatalogCategory, CatalogProduct } from "@/lib/catalog-products";

type PreorderExperienceProps = {
  locale: string;
  products: CatalogProduct[];
  initialProductId?: string;
  storageAvailable: boolean;
};

type FormErrors = Partial<Record<"name" | "phone" | "email" | "consent" | "form", string>>;
type SubmissionResult = { reference: string; notification: "sent" | "not_configured" | "failed" };
type SelectedItem = { productId: string; quantity: number };

const categoryOrder: CatalogCategory[] = ["cleaning", "robot", "massage", "electronics", "accessories"];

export function PreorderExperience({ locale, products, initialProductId, storageAvailable }: PreorderExperienceProps) {
  const language: PreorderLocale = locale === "mn" ? "mn" : "en";
  const copy = getPreorderCopy(language);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"all" | CatalogCategory>("all");
  const [brand, setBrand] = useState("all");
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>(() => products.some((product) => product._id === initialProductId) && initialProductId ? [{ productId: initialProductId, quantity: 1 }] : []);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  const productMap = useMemo(() => new Map(products.map((product) => [product._id, product])), [products]);
  const selectedProducts = selectedItems.flatMap((item) => {
    const product = productMap.get(item.productId);
    return product ? [{ item, product }] : [];
  });
  const selectedIds = new Set(selectedItems.map((item) => item.productId));
  const canEstimateTotal = selectedProducts.length > 0 && selectedProducts.every(({ product }) => typeof product.unitPrice === "number" && Number.isFinite(product.unitPrice) && product.unitPrice > 0);
  const estimatedTotal = canEstimateTotal ? selectedProducts.reduce((total, { item, product }) => total + (product.unitPrice ?? 0) * item.quantity, 0) : null;
  const activeStep = result || submitting ? 3 : selectedItems.length ? 2 : 1;
  const brands = useMemo(() => [...new Set(products.map((product) => product.brand).filter((value): value is string => Boolean(value)))].sort(), [products]);
  const categories = useMemo(() => categoryOrder.filter((item) => products.some((product) => product.categories.includes(item))), [products]);
  const filteredProducts = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return products.filter((product) => {
      const matchesSearch = !term || `${product.name} ${product.brand ?? ""} ${product.sourceCategory ?? ""}`.toLocaleLowerCase().includes(term);
      const matchesCategory = category === "all" || product.categories.includes(category);
      const matchesBrand = brand === "all" || product.brand === brand;
      return matchesSearch && matchesCategory && matchesBrand;
    });
  }, [brand, category, products, search]);

  function selectProduct(productId: string) {
    setSelectedItems((current) => current.some((item) => item.productId === productId)
      ? current.filter((item) => item.productId !== productId)
      : [...current, { productId, quantity: 1 }]);
    setResult(null);
  }

  function updateQuantity(productId: string, quantity: number) {
    const safeQuantity = Math.min(99, Math.max(1, Math.trunc(quantity) || 1));
    setSelectedItems((current) => current.map((item) => item.productId === productId ? { ...item, quantity: safeQuantity } : item));
    setResult(null);
  }

  function removeProduct(productId: string) {
    setSelectedItems((current) => current.filter((item) => item.productId !== productId));
    setResult(null);
  }

  function validate(form: HTMLFormElement) {
    const data = new FormData(form);
    const nextErrors: FormErrors = {};
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    if (name.length < 2) nextErrors.name = copy.required;
    if (!/^\+?[0-9 ()-]{8,20}$/.test(phone) || phone.replace(/\D/g, "").length < 8) nextErrors.phone = copy.invalidPhone;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = copy.invalidEmail;
    if (data.get("consent") !== "on") nextErrors.consent = copy.consentRequired;
    if (!selectedItems.length) nextErrors.form = copy.noSelection;
    if (selectedItems.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1)) nextErrors.form = copy.invalidQuantity;
    setErrors(nextErrors);
    return { valid: Object.keys(nextErrors).length === 0, data };
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!storageAvailable || submitting) return;
    const { valid, data } = validate(event.currentTarget);
    if (!valid || !selectedItems.length) return;
    setSubmitting(true);
    setErrors({});
    try {
      const response = await fetch("/api/preorders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: String(data.get("name") ?? ""),
            phone: String(data.get("phone") ?? ""),
            email: String(data.get("email") ?? ""),
            notes: String(data.get("notes") ?? ""),
          },
          items: selectedItems.map(({ productId, quantity }) => ({ productId, quantity })),
          consent: data.get("consent") === "on",
          website: String(data.get("website") ?? ""),
          startedAt,
        }),
      });
      const payload = await response.json() as { reference?: string; notification?: SubmissionResult["notification"]; error?: string };
      if (!response.ok || !payload.reference) {
        setErrors({ form: payload.error || copy.genericError });
        return;
      }
      setResult({ reference: payload.reference, notification: payload.notification ?? "not_configured" });
    } catch {
      setErrors({ form: copy.genericError });
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setResult(null);
    setSelectedItems((current) => current.map((item) => ({ ...item, quantity: 1 })));
    setStartedAt(Date.now());
    setErrors({});
  }

  return (
    <main className="bg-white text-slate-950">
      <section className="border-b border-slate-200 bg-white py-14 md:py-20">
        <div className="container max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--cta)]">{copy.eyebrow}</p>
          <h1 className="mt-4 max-w-3xl text-[2rem] font-semibold leading-[1.12] tracking-[-.04em] md:text-[2.75rem]">{copy.title}</h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-slate-600 md:text-base">{copy.subtitle}</p>
          <ol className="mt-9 grid max-w-xl grid-cols-3" aria-label={copy.title}>
            {copy.steps.map((step, index) => {
              const stepNumber = index + 1;
              const completed = stepNumber < activeStep || (stepNumber === 3 && Boolean(result));
              const active = stepNumber === activeStep && !completed;
              return (
                <li
                  key={step}
                  className="relative flex min-w-0 flex-col items-center text-center"
                  aria-current={active ? "step" : undefined}
                  data-state={completed ? "completed" : active ? "active" : "upcoming"}
                >
                  {index < copy.steps.length - 1 ? (
                    <span aria-hidden="true" className="absolute left-1/2 top-[17px] h-0.5 w-full bg-slate-200 md:top-[19px]">
                      <span className={`block h-full origin-left bg-[var(--cta)] transition-transform duration-[250ms] motion-reduce:transition-none ${completed ? "scale-x-100" : "scale-x-0"}`} />
                    </span>
                  ) : null}
                  <span className={`relative z-10 grid size-9 place-items-center rounded-full border text-xs font-bold transition-[background-color,border-color,color,transform] duration-[250ms] motion-reduce:transition-none md:size-10 md:text-sm ${completed ? "border-sky-200 bg-sky-100 text-[var(--cta)]" : active ? "scale-105 border-[var(--cta)] bg-[var(--cta)] text-white" : "border-slate-200 bg-slate-100 text-slate-400"}`}>
                    {completed ? <Check aria-hidden="true" size={17} strokeWidth={2.4} /> : stepNumber}
                  </span>
                  <span className={`mt-2.5 max-w-full px-1 text-[11px] font-medium leading-4 transition-colors duration-[250ms] motion-reduce:transition-none sm:text-xs md:text-sm ${completed ? "text-[var(--cta)]" : active ? "font-semibold text-slate-900" : "text-slate-400"}`}>
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="bg-slate-50 py-14 md:py-20">
        <div className="container max-w-6xl">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-[-.03em] md:text-3xl">{copy.productsTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 md:text-[15px]">{copy.productsLead}</p>
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-[1fr_14rem_14rem]">
            <label className="relative block">
              <span className="sr-only">{copy.search}</span>
              <Search aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[var(--cta)] focus:ring-2 focus:ring-sky-100" placeholder={copy.search} />
            </label>
            <label>
              <span className="sr-only">{copy.allCategories}</span>
              <select value={category} onChange={(event) => setCategory(event.target.value as "all" | CatalogCategory)} className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-[var(--cta)] focus:ring-2 focus:ring-sky-100">
                <option value="all">{copy.allCategories}</option>
                {categories.map((item) => <option key={item} value={item}>{preorderCategoryLabels[language][item]}</option>)}
              </select>
            </label>
            <label>
              <span className="sr-only">{copy.allBrands}</span>
              <select value={brand} onChange={(event) => setBrand(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-[var(--cta)] focus:ring-2 focus:ring-sky-100">
                <option value="all">{copy.allBrands}</option>
                {brands.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-[.12em] text-slate-500">{filteredProducts.length} {copy.results}</p>
          {filteredProducts.length ? (
            <div className="catalog-products-grid preorder-products-grid mt-4">
              {filteredProducts.map((product) => {
                const selected = selectedIds.has(product._id);
                const primaryImage = product.attachment?.url;
                const hoverImage = product.attachmentMore?.[0]?.url;
                const hasDiscount = Boolean(
                  product.discountPercent &&
                    product.originalPrice &&
                    product.unitPrice &&
                    product.originalPrice > product.unitPrice
                );

                return (
                  <article
                    key={product._id}
                    className="catalog-minimal-card preorder-catalog-card group flex h-full min-w-0 flex-col overflow-hidden border bg-white text-[var(--foreground)]"
                    data-selected={selected ? "true" : "false"}
                  >
                    <div className="catalog-minimal-media preorder-card-image relative overflow-hidden bg-[var(--product-surface)]">
                      <div className="absolute left-3 top-3 z-30 flex flex-col items-start gap-1.5">
                        <span className="rounded-full bg-[var(--cta)] px-2.5 py-1 text-[11px] font-semibold leading-none text-white">{copy.explicitlyPreorder}</span>
                        {hasDiscount ? (
                          <span className="rounded-full bg-[var(--sale)] px-2.5 py-1 text-[11px] font-bold leading-none text-white">
                            -{product.discountPercent}%
                          </span>
                        ) : null}
                      </div>
                      {primaryImage ? (
                        <>
                          <Image
                            src={primaryImage}
                            alt={product.name ?? ""}
                            fill
                            className={`catalog-minimal-image catalog-minimal-image-primary object-contain p-2.5 sm:p-3 ${hoverImage ? "catalog-minimal-image-swappable" : ""}`}
                            sizes="(min-width: 1720px) 18vw, (min-width: 1280px) 20vw, (min-width: 1024px) 26vw, 50vw"
                          />
                          {hoverImage ? (
                            <Image
                              src={hoverImage}
                              alt=""
                              fill
                              className="catalog-minimal-image catalog-minimal-image-secondary object-contain p-2.5 sm:p-3"
                              sizes="(min-width: 1720px) 18vw, (min-width: 1280px) 20vw, (min-width: 1024px) 26vw, 50vw"
                            />
                          ) : null}
                        </>
                      ) : null}
                      <span aria-hidden="true" className="preorder-card-image-overlay absolute inset-0 z-10" />
                      <button
                        type="button"
                        onClick={() => selectProduct(product._id)}
                        aria-label={`${selected ? copy.selected : copy.select}: ${product.name}`}
                        aria-pressed={selected}
                        data-selected={selected}
                        className="preorder-image-action absolute left-1/2 top-1/2 z-30 grid size-12 place-items-center rounded-full border border-[var(--border)] bg-white text-[var(--cta)]"
                      >
                        {selected ? <Check aria-hidden="true" size={23} strokeWidth={2.4} /> : <Plus aria-hidden="true" size={23} strokeWidth={2.2} />}
                      </button>
                    </div>
                    <div className="flex min-h-[5.5rem] flex-1 flex-col px-3 pb-3 pt-2.5 sm:px-3.5 sm:pb-3.5">
                      <h3 className="line-clamp-2 min-h-[2.7em] text-sm font-medium leading-[1.35] text-[var(--product-text)] sm:text-[15px]">{product.name}</h3>
                      {product.unitPrice ? (
                        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <p className="text-base font-semibold tracking-[-.02em] text-[var(--product-text)] sm:text-[17px]">{formatPrice(product.unitPrice)}</p>
                          {hasDiscount && product.originalPrice ? (
                            <p className="text-xs font-medium text-[var(--product-muted)] line-through sm:text-[13px]">{formatPrice(product.originalPrice)}</p>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><h3 className="font-semibold">{copy.emptyTitle}</h3><p className="mt-2 text-sm text-slate-500">{copy.emptyLead}</p></div>}
        </div>
      </section>

      <section className="scroll-mt-24 border-t border-slate-200 bg-white py-14 md:py-20">
        <div className="container grid max-w-6xl gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-[var(--cta)]">02</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-.03em] md:text-3xl">{copy.formTitle}</h2>
            <p className="mt-4 text-sm leading-6 text-slate-600">{copy.formLead}</p>
            <p className="mt-6 rounded-xl border border-sky-100 bg-sky-50 p-4 text-sm leading-6 text-slate-700">{copy.businessNote}</p>
          </div>

          <div>
            {result ? (
              <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-6 md:p-9" role="status">
                <div className="grid size-11 place-items-center rounded-full bg-[var(--cta)] text-white"><Check aria-hidden="true" size={22} /></div>
                <h3 className="mt-5 text-2xl font-semibold tracking-[-.03em]">{copy.successTitle}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{copy.successLead}</p>
                <p className="mt-5 text-sm font-semibold text-slate-800">{copy.reference}: <span className="text-[var(--cta)]">{result.reference}</span></p>
                {result.notification !== "sent" ? <p className="mt-3 text-xs leading-5 text-slate-500">{copy.notificationPending}</p> : null}
                <button type="button" onClick={resetForm} className="mt-6 min-h-11 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold hover:border-[var(--cta)] hover:text-[var(--cta)]">{copy.again}</button>
              </div>
            ) : (
              <form noValidate onSubmit={submit} className="space-y-5">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3">
                    <h3 className="text-sm font-semibold text-slate-900">{copy.selectedProducts}</h3>
                    <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-[var(--cta)]">{selectedItems.length}</span>
                  </div>
                  {selectedProducts.length ? (
                    <ul className="divide-y divide-slate-200">
                      {selectedProducts.map(({ item, product }) => (
                        <li key={product._id} className="grid gap-3 p-4 sm:grid-cols-[4.5rem_minmax(0,1fr)_auto] sm:items-center">
                          <div className="relative size-[4.5rem] overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
                            <Image key={product._id} src={product.attachment?.url} fallback="/images/placeholder.png" alt={product.name ?? ""} fill className="object-contain p-2" sizes="72px" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-[.1em] text-slate-500">{product.brand || "ROBOT MALL"}</p>
                            <p className="mt-1 text-sm font-semibold leading-5 text-slate-900">{product.name}</p>
                            {product.unitPrice ? <p className="mt-1 text-sm font-semibold text-[var(--cta)]">{formatPrice(product.unitPrice)}</p> : null}
                          </div>
                          <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1" aria-label={`${copy.quantity}: ${product.name}`}>
                              <button type="button" onClick={() => updateQuantity(product._id, item.quantity - 1)} disabled={item.quantity <= 1} aria-label={`${copy.decreaseQuantity}: ${product.name}`} className="grid size-9 place-items-center rounded-lg text-slate-600 transition hover:bg-sky-50 hover:text-[var(--cta)] disabled:cursor-not-allowed disabled:opacity-35"><Minus aria-hidden="true" size={15} /></button>
                              <output className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-label={`${copy.quantity}: ${item.quantity}`}>{item.quantity}</output>
                              <button type="button" onClick={() => updateQuantity(product._id, item.quantity + 1)} disabled={item.quantity >= 99} aria-label={`${copy.increaseQuantity}: ${product.name}`} className="grid size-9 place-items-center rounded-lg text-slate-600 transition hover:bg-sky-50 hover:text-[var(--cta)] disabled:cursor-not-allowed disabled:opacity-35"><Plus aria-hidden="true" size={15} /></button>
                            </div>
                            <button type="button" onClick={() => removeProduct(product._id)} aria-label={`${copy.removeProduct}: ${product.name}`} className="grid size-10 place-items-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cta)]"><Trash2 aria-hidden="true" size={17} /></button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-5 py-8 text-center"><p className="text-sm font-semibold">{copy.noSelection}</p><p className="mt-1 text-xs leading-5 text-slate-500">{copy.productsLead}</p></div>
                  )}
                  {selectedProducts.length ? (
                    <div className="border-t border-slate-200 bg-white px-4 py-4">
                      {estimatedTotal !== null ? <div className="flex items-center justify-between gap-4"><span className="text-sm font-medium text-slate-600">{copy.estimatedTotal}</span><strong className="text-lg font-semibold text-[var(--cta)]">{formatPrice(estimatedTotal)}</strong></div> : <p className="text-xs leading-5 text-slate-500">{copy.totalUnavailable}</p>}
                      <p className="mt-1 text-[11px] leading-5 text-slate-500">{copy.estimatedTotalNote}</p>
                    </div>
                  ) : null}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label={copy.name} error={errors.name}><input name="name" autoComplete="name" maxLength={100} placeholder={copy.namePlaceholder} className="preorder-input" aria-invalid={Boolean(errors.name)} /></Field>
                  <Field label={copy.phone} error={errors.phone}><input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder={copy.phonePlaceholder} className="preorder-input" aria-invalid={Boolean(errors.phone)} /></Field>
                </div>
                <Field label={copy.email} error={errors.email}><input name="email" type="email" autoComplete="email" maxLength={160} placeholder={copy.emailPlaceholder} className="preorder-input" aria-invalid={Boolean(errors.email)} /></Field>
                <Field label={copy.notes}><textarea name="notes" rows={4} maxLength={500} placeholder={copy.notesPlaceholder} className="preorder-input min-h-28 resize-y py-3" /></Field>
                <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
                <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-slate-600">
                  <input name="consent" type="checkbox" className="mt-1 size-4 flex-none accent-[var(--cta)]" aria-invalid={Boolean(errors.consent)} />
                  <span>{copy.consent} <a href="#privacy-notice" className="font-semibold text-[var(--cta)] underline decoration-sky-200 underline-offset-2">{copy.privacyLink}</a></span>
                </label>
                {errors.consent ? <p className="text-xs font-medium text-red-600">{errors.consent}</p> : null}
                {errors.form ? <p className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700" role="alert">{errors.form}</p> : null}
                {!storageAvailable ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-4" role="alert"><p className="text-sm font-semibold text-amber-900">{copy.unavailableTitle}</p><p className="mt-1 text-xs leading-5 text-amber-800">{copy.unavailableLead}</p></div> : null}
                <button type="submit" disabled={!storageAvailable || submitting} className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--cta)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50">{submitting ? copy.submitting : copy.submit}</button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section id="privacy-notice" className="scroll-mt-24 border-t border-slate-200 bg-slate-50 py-10">
        <div className="container flex max-w-6xl items-start gap-4"><ShieldCheck aria-hidden="true" className="mt-1 flex-none text-[var(--cta)]" size={22} /><div><h2 className="text-base font-semibold">{copy.privacyTitle}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{copy.privacyBody}</p></div></div>
      </section>
    </main>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-700">{label}</span>{children}{error ? <span className="mt-1.5 block text-xs font-medium text-red-600">{error}</span> : null}</label>;
}
