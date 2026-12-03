"use client";

import { FormEvent, useState } from "react";

type TopicKey = "product" | "delivery" | "service";
type FormCopy = {
  name: string;
  phone: string;
  email: string;
  organization: string;
  optional: string;
  topic: string;
  message: string;
  submit: string;
  required: string;
  invalidEmail: string;
  invalidPhone: string;
  unavailable: string;
  topics: Readonly<Record<TopicKey | "other", string>>;
};

type FieldName = "name" | "phone" | "email" | "topic" | "message";
type Errors = Partial<Record<FieldName, string>>;

export default function ContactForm({ copy, defaultTopic }: { copy: FormCopy; defaultTopic: TopicKey }) {
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    const data = new FormData(event.currentTarget);
    const next: Errors = {};
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const topic = String(data.get("topic") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name) next.name = copy.required;
    if (!phone) next.phone = copy.required;
    else if (phone.replace(/\D/g, "").length < 8) next.phone = copy.invalidPhone;
    if (!email) next.email = copy.required;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = copy.invalidEmail;
    if (!topic) next.topic = copy.required;
    if (!message) next.message = copy.required;

    setErrors(next);
    if (Object.keys(next).length) return;
    setNotice(copy.unavailable);
  }

  const errorFor = (name: FieldName) => errors[name] ? <span id={`${name}-error`} className="contact-premium-field-error">{errors[name]}</span> : null;

  return (
    <form id="contact-form-fields" className="contact-premium-form" onSubmit={submit} noValidate>
      <label className="contact-premium-field">
        <span>{copy.name}</span>
        <input name="name" autoComplete="name" required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
        {errorFor("name")}
      </label>
      <label className="contact-premium-field">
        <span>{copy.phone}</span>
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-error" : undefined} />
        {errorFor("phone")}
      </label>
      <label className="contact-premium-field">
        <span>{copy.email}</span>
        <input name="email" type="email" inputMode="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
        {errorFor("email")}
      </label>
      <label className="contact-premium-field">
        <span>{copy.organization} <small>({copy.optional})</small></span>
        <input name="organization" autoComplete="organization" />
      </label>
      <label className="contact-premium-field contact-premium-field-wide">
        <span>{copy.topic}</span>
        <select name="topic" defaultValue={defaultTopic} required aria-invalid={Boolean(errors.topic)} aria-describedby={errors.topic ? "topic-error" : undefined}>
          {Object.entries(copy.topics).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        {errorFor("topic")}
      </label>
      <label className="contact-premium-field contact-premium-field-wide">
        <span>{copy.message}</span>
        <textarea name="message" rows={5} required aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : undefined} />
        {errorFor("message")}
      </label>
      <button type="submit" className="contact-premium-submit">{copy.submit}</button>
      {notice ? <p className="contact-premium-form-notice" role="status" aria-live="polite">{notice}</p> : null}
    </form>
  );
}
