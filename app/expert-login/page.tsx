"use client";

import { FormEvent, useState } from "react";

type AuthMode = "signup" | "signin";

type ExpertProfile = {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  services: string[];
};

export default function ExpertLoginPage() {
  const [mode, setMode] = useState<AuthMode>("signup");

  const enterDashboard = (profile: ExpertProfile) => {
    sessionStorage.setItem("kalo-expert-profile", JSON.stringify(profile));
    window.location.href = "/expert-dashboard";
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "");
    const phone = String(data.get("phone") || "");
    const name = String(data.get("name") || "KALO Expert");
    enterDashboard({ name, email, phone, skills: [], services: [] });
  };

  const handleGoogle = () => enterDashboard({ name: "New KALO Expert", email: "", phone: "", skills: [], services: [] });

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
          <button className={mode === "signup" ? "active" : ""} type="button" role="tab" aria-selected={mode === "signup"} onClick={() => setMode("signup")}>Sign up</button>
          <button className={mode === "signin" ? "active" : ""} type="button" role="tab" aria-selected={mode === "signin"} onClick={() => setMode("signin")}>Sign in</button>
        </div>

        <div className="auth-heading">
          <span className="auth-kicker">KALO ONLINE EXPERTS</span>
          <h1>{mode === "signup" ? "Create an account" : "Welcome back"}</h1>
          <p>{mode === "signup" ? "Join our network and offer your expertise to customers across Tanzania." : "Sign in to manage your expert profile and service requests."}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "signup" && <label>Full name<input name="name" type="text" placeholder="Your full name" required /></label>}
          <label>Email address<input name="email" type="email" placeholder="you@example.com" required /></label>
          {mode === "signup" && <label>Phone number<input name="phone" type="tel" placeholder="+255 700 000 000" required /></label>}
          <label>Password<input name="password" type="password" placeholder="At least 8 characters" minLength={8} required /></label>
          {mode === "signup" && <label className="auth-check"><input type="checkbox" required /> <span>I agree to the expert terms and service standards.</span></label>}
          <button className="auth-submit" type="submit">{mode === "signup" ? "Create expert account" : "Sign in to expert account"}<span aria-hidden="true">↗</span></button>
        </form>

        <div className="auth-divider"><span>or continue with</span></div>
        <button className="google-btn" type="button" onClick={handleGoogle}><span className="google-g">G</span> Continue with Google</button>
        <p className="auth-legal">Your skills and services will be required inside the dashboard before you can receive client assignments.</p>
      </section>
    </main>
  );
}
