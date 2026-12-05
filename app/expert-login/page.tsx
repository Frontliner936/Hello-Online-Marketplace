"use client";

import { FormEvent, useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";

export default function ExpertLoginPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get("error") === "auth_not_configured") {
      setError("Authentication is not configured for this deployment yet. Please contact the site administrator.");
    } else if (query.get("error") === "confirmation") {
      setError("That confirmation link could not be verified. Please contact the site administrator.");
    } else if (query.get("error") === "admin_required") {
      setError("This account is not authorized for the administrator dashboard.");
    } else if (query.get("error") === "expert_required") {
      setError("This account is not authorized for the expert workspace. Contact the site administrator.");
    }
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const query = new URLSearchParams(window.location.search);
    const requestedNext = query.get("next");
    const destination = requestedNext?.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/expert-dashboard";
    const needsAdminRole = destination === "/admin" || destination.startsWith("/admin/");

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      if (!data.user) throw new Error("The account could not be verified. Please try again.");

      const { data: roleRecord, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (roleError) {
        await supabase.auth.signOut();
        throw new Error("We couldn't verify this account's permissions. Please contact the site administrator.");
      }

      const authorized = needsAdminRole ? roleRecord?.role === "admin" : roleRecord?.role === "expert";
      if (!authorized) {
        await supabase.auth.signOut();
        throw new Error(needsAdminRole
          ? "This account is not authorized for the administrator dashboard."
          : "This account is not authorized for the expert workspace. Contact the site administrator.");
      }

      window.location.assign(destination);
      return;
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

      <section className="auth-card" aria-label="Authorized account sign in">
        <button className="auth-close" type="button" aria-label="Close and return home" onClick={() => { window.location.href = "/"; }}>×</button>
        <div className="auth-heading">
          <span className="auth-kicker">KALO ONLINE EXPERTS</span>
          <h1>Welcome back</h1>
          <p>Sign in with an account already created and authorized in Supabase.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>Email address<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" placeholder="Your password" autoComplete="current-password" required /></label>
          {error && <p className="auth-feedback auth-feedback-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : "Sign in"}<span aria-hidden="true">↗</span></button>
        </form>

        <p className="auth-legal">Public account creation is not available here. Only accounts with the correct Supabase role can open the expert or admin workspace.</p>
      </section>
    </main>
  );
}
