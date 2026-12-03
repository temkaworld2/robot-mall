"use client";

import { FormEvent, useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useLocale } from "next-intl";
import Image from "@/components/common/Image";
import { Input } from "@/components/ui/input";
import { useLogin } from "@/hooks/auth";
import { Link } from "@/i18n/routing";

export default function LoginPage() {
  const locale = useLocale();
  const isMn = locale === "mn";
  const { login, loading, error } = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const copy = isMn ? {
    title: "Нэвтрэх",
    lead: "Robot Mall бүртгэлдээ нэвтэрнэ үү.",
    email: "И-мэйл хаяг",
    password: "Нууц үг",
    submit: "Нэвтрэх",
    submitting: "Нэвтэрч байна...",
    noAccount: "Бүртгэлгүй юу?",
    register: "Бүртгүүлэх",
    showPassword: "Нууц үгийг харуулах",
    hidePassword: "Нууц үгийг нуух",
    error: "Нэвтрэхэд алдаа гарлаа. И-мэйл хаяг болон нууц үгээ шалгана уу.",
  } : {
    title: "Login",
    lead: "Sign in to your Robot Mall account.",
    email: "Email",
    password: "Password",
    submit: "Login",
    submitting: "Signing in...",
    noAccount: "Don’t have an account?",
    register: "Register",
    showPassword: "Show password",
    hidePassword: "Hide password",
    error: "Unable to sign in. Please check your email and password.",
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    try {
      const result = await login({ email, password });
      if (!result.success) setSubmitError(copy.error);
    } catch {
      setSubmitError(copy.error);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-card" aria-labelledby="login-title">
        <Link href="/" className="auth-logo-link" aria-label="Robot Mall">
          <Image src="/robotmall-logo-navbar.png" alt="ROBOT MALL" width={2048} height={355} priority className="auth-logo" />
        </Link>

        <header className="auth-header">
          <h1 id="login-title">{copy.title}</h1>
          <p>{copy.lead}</p>
        </header>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span>{copy.email}</span>
            <span className="auth-input-wrap">
              <Mail aria-hidden="true" size={18} />
              <Input
                required
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="auth-input"
              />
            </span>
          </label>

          <label className="auth-field">
            <span>{copy.password}</span>
            <span className="auth-input-wrap">
              <LockKeyhole aria-hidden="true" size={18} />
              <Input
                required
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="auth-input auth-password-input"
              />
              <button
                type="button"
                className="auth-password-toggle"
                aria-label={showPassword ? copy.hidePassword : copy.showPassword}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>

          {submitError || error ? <p className="auth-message auth-error" role="alert">{copy.error}</p> : null}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? <span className="auth-spinner" aria-hidden="true" /> : null}
            <span>{loading ? copy.submitting : copy.submit}</span>
          </button>
        </form>

        <p className="auth-switch">
          {copy.noAccount} <Link href="/register">{copy.register}</Link>
        </p>
      </section>
    </div>
  );
}
