"use client";

import { FormEvent, useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, Phone, UserRound } from "lucide-react";
import { useLocale } from "next-intl";
import Image from "@/components/common/Image";
import { Input } from "@/components/ui/input";
import { useRegister } from "@/hooks/auth";
import { Link } from "@/i18n/routing";

type RegistrationForm = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
};

const initialForm: RegistrationForm = {
  email: "",
  password: "",
  firstName: "",
  lastName: "",
  phone: "",
};

export default function RegisterPage() {
  const locale = useLocale();
  const isMn = locale === "mn";
  const { register, loading, error } = useRegister();
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState(false);

  const copy = isMn ? {
    title: "Бүртгүүлэх",
    lead: "Robot Mall-д бүртгэл үүсгэн захиалгаа хялбар удирдаарай.",
    firstName: "Нэр",
    lastName: "Овог",
    email: "И-мэйл хаяг",
    phone: "Утасны дугаар",
    password: "Нууц үг",
    submit: "Бүртгүүлэх",
    submitting: "Бүртгэж байна...",
    hasAccount: "Бүртгэлтэй юу?",
    login: "Нэвтрэх",
    showPassword: "Нууц үгийг харуулах",
    hidePassword: "Нууц үгийг нуух",
    error: "Бүртгэл үүсгэхэд алдаа гарлаа. Мэдээллээ шалгаад дахин оролдоно уу.",
    success: "Бүртгэл амжилттай үүслээ. Та одоо нэвтрэх боломжтой.",
  } : {
    title: "Register",
    lead: "Create a Robot Mall account to manage your orders easily.",
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    phone: "Phone number",
    password: "Password",
    submit: "Register",
    submitting: "Creating account...",
    hasAccount: "Already have an account?",
    login: "Login",
    showPassword: "Show password",
    hidePassword: "Hide password",
    error: "Unable to create your account. Please check your information and try again.",
    success: "Your account was created successfully. You can now sign in.",
  };

  function updateField(field: keyof RegistrationForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    setSuccess(false);

    try {
      const result = await register(form);
      if (result.success) setSuccess(true);
      else setSubmitError(copy.error);
    } catch {
      setSubmitError(copy.error);
    }
  }

  return (
    <div className="auth-page auth-register-page">
      <section className="auth-card" aria-labelledby="register-title">
        <Link href="/" className="auth-logo-link" aria-label="Robot Mall">
          <Image src="/robotmall-logo-navbar.png" alt="ROBOT MALL" width={2048} height={355} priority className="auth-logo" />
        </Link>

        <header className="auth-header">
          <h1 id="register-title">{copy.title}</h1>
          <p>{copy.lead}</p>
        </header>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-name-grid">
            <label className="auth-field">
              <span>{copy.firstName}</span>
              <span className="auth-input-wrap">
                <UserRound aria-hidden="true" size={18} />
                <Input required autoComplete="given-name" value={form.firstName} onChange={(event) => updateField("firstName", event.target.value)} className="auth-input" />
              </span>
            </label>
            <label className="auth-field">
              <span>{copy.lastName}</span>
              <span className="auth-input-wrap">
                <UserRound aria-hidden="true" size={18} />
                <Input required autoComplete="family-name" value={form.lastName} onChange={(event) => updateField("lastName", event.target.value)} className="auth-input" />
              </span>
            </label>
          </div>

          <label className="auth-field">
            <span>{copy.email}</span>
            <span className="auth-input-wrap">
              <Mail aria-hidden="true" size={18} />
              <Input required type="email" inputMode="email" autoComplete="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} className="auth-input" />
            </span>
          </label>

          <label className="auth-field">
            <span>{copy.phone}</span>
            <span className="auth-input-wrap">
              <Phone aria-hidden="true" size={18} />
              <Input required type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} className="auth-input" />
            </span>
          </label>

          <label className="auth-field">
            <span>{copy.password}</span>
            <span className="auth-input-wrap">
              <LockKeyhole aria-hidden="true" size={18} />
              <Input required type={showPassword ? "text" : "password"} autoComplete="new-password" value={form.password} onChange={(event) => updateField("password", event.target.value)} className="auth-input auth-password-input" />
              <button type="button" className="auth-password-toggle" aria-label={showPassword ? copy.hidePassword : copy.showPassword} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>

          {submitError || error ? <p className="auth-message auth-error" role="alert">{copy.error}</p> : null}
          {success ? <p className="auth-message auth-success" role="status">{copy.success}</p> : null}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? <span className="auth-spinner" aria-hidden="true" /> : null}
            <span>{loading ? copy.submitting : copy.submit}</span>
          </button>
        </form>

        <p className="auth-switch">
          {copy.hasAccount} <Link href="/login">{copy.login}</Link>
        </p>
      </section>
    </div>
  );
}
