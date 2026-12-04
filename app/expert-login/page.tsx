"use client";

import { FormEvent, useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";

type AuthMode = "signup" | "signin";

export default function ExpertLoginPage() {
  const [mode, setMode] = useState<AuthMode>("signup");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get("mode") === "signin" || query.get("next") === "/admin" || query.get("error") === "admin_required") setMode("signin");
    if (query.get("error") === "auth_not_configured") {
      setError("Authentication is not configured for this deployment yet. Please contact the site administrator.");
    } else if (query.get("error") === "confirmation") {
      setError("That confirmation link could not be verified. Please request a new sign-up email and try again.");
    } else if (query.get("error") === "admin_required") {
      setError("Your account is signed in but does not have administrator access.");
    }
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    try {
      const supabase = createClient();
      if (mode === "signup") {
        const name = String(form.get("name") || "").trim();
        const phone = String(form.get("phone") || "").trim();
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name, phone, account_type: "expert" },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/expert-dashboard`,
          },
        });
        if (authError) throw authError;
        if (data.session) {
          window.location.assign("/expert-dashboard");
          return;
        }
        setNotice("Account created. Check your email and click the confirmation link before signing in.");
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        const requestedNext = new URLSearchParams(window.location.search).get("next");
        const destination = requestedNext?.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/expert-dashboard";
        window.location.assign(destination);
        return;
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't complete sign-in. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="expert-auth-shell">
      <div className="aurora aurora-one" />
      <div className="aurora aurora-two" />
      <div className="aurora aurora-three" />
      <div className="aurora-line" />

      <header className="expert-auth-header">
        <a className="auth-brand" href="/" aria-label="KALO ONLINE EXPERTS home">
          <span className="brand-mark">K</span>
          <span>KALO <b>EXPERTS</b></span>
        </a>
        <a className="auth-back" href="/">Back to website <span aria-hidden="true">↗</span></a>
      </header>

      <section className="auth-card" aria-label="Expert account access">
        <button className="auth-close" type="button" aria-label="Close and return home" onClick={() => { window.location.href = "/"; }}>×</button>
        <div className="auth-tabs" role="tablist" aria-label="Account access mode">
          <button className={mode === "signup" ? "active" : ""} type="button" role="tab" aria-selected={mode === "signup"} onClick={() => { setMode("signup"); setError(""); setNotice(""); }}>Sign up</button>
          <button className={mode === "signin" ? "active" : ""} type="button" role="tab" aria-selected={mode === "signin"} onClick={() => { setMode("signin"); setError(""); setNotice(""); }}>Sign in</button>
        </div>

        <div className="auth-heading">
          <span className="auth-kicker">KALO ONLINE EXPERTS</span>
          <h1>{mode === "signup" ? "Create an account" : "Welcome back"}</h1>
          <p>{mode === "signup" ? "Join our network and offer your expertise to customers across Tanzania." : "Sign in to manage your expert profile and service requests."}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "signup" && <label>Full name<input name="name" type="text" placeholder="Your full name" autoComplete="name" required /></label>}
          <label>Email address<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label>
          {mode === "signup" && <label>Phone number<input name="phone" type="tel" placeholder="+255 700 000 000" autoComplete="tel" required /></label>}
          <label>Password<input name="password" type="password" placeholder="At least 8 characters" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required /></label>
          {mode === "signup" && <label className="auth-check"><input type="checkbox" required /> <span>I agree to the expert terms and service standards.</span></label>}
          {error && <p className="auth-feedback auth-feedback-error" role="alert">{error}</p>}
          {notice && <p className="auth-feedback auth-feedback-success" role="status">{notice}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create expert account" : "Sign in to expert account"}<span aria-hidden="true">↗</span></button>
        </form>

        <p className="auth-legal">Your skills and services will be required inside the dashboard before you can receive client assignments.</p>
      </section>
    </main>
  );
}
