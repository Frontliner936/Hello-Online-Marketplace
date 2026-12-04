"use client";

import { FormEvent, useState } from "react";

type AuthMode = "signup" | "signin";

export default function ExpertLoginPage() {
  const [mode, setMode] = useState<AuthMode>("signup");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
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
          <button className={mode === "signup" ? "active" : ""} type="button" role="tab" aria-selected={mode === "signup"} onClick={() => { setMode("signup"); setSubmitted(false); }}>Sign up</button>
          <button className={mode === "signin" ? "active" : ""} type="button" role="tab" aria-selected={mode === "signin"} onClick={() => { setMode("signin"); setSubmitted(false); }}>Sign in</button>
        </div>

        <div className="auth-heading">
          <span className="auth-kicker">KALO ONLINE EXPERTS</span>
          <h1>{mode === "signup" ? "Create an account" : "Welcome back"}</h1>
          <p>{mode === "signup" ? "Join our network and offer your expertise to customers across Tanzania." : "Sign in to manage your expert profile and service requests."}</p>
        </div>

        {submitted ? (
          <div className="auth-success" role="status">
            <span className="success-mark">✓</span>
            <strong>{mode === "signup" ? "Application started" : "Sign-in ready"}</strong>
            <p>This demo form is ready for authentication and database connection in the next development stage.</p>
            <button className="auth-submit" type="button" onClick={() => setSubmitted(false)}>Back to form</button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "signup" && <label>Full name<input name="name" type="text" placeholder="Your full name" required /></label>}
            <label>Email address<input name="email" type="email" placeholder="you@example.com" required /></label>
            {mode === "signup" && <label>Expertise area<select name="expertise" defaultValue=""><option value="" disabled>Select your expertise</option><option>Career & documents</option><option>Creative services</option><option>Business services</option><option>Technology</option><option>Other</option></select></label>}
            <label>Password<input name="password" type="password" placeholder="At least 8 characters" minLength={8} required /></label>
            {mode === "signup" && <label className="auth-check"><input type="checkbox" required /> <span>I agree to the expert terms and service standards.</span></label>}
            <button className="auth-submit" type="submit">{mode === "signup" ? "Create expert account" : "Sign in to expert account"}<span aria-hidden="true">↗</span></button>
          </form>
        )}

        <div className="auth-divider"><span>or continue with</span></div>
        <button className="google-btn" type="button" onClick={() => setSubmitted(true)}><span className="google-g">G</span> Continue with Google</button>
        <p className="auth-legal">By continuing, you agree to KALO ONLINE EXPERTS terms and privacy policy.</p>
      </section>
    </main>
  );
}
