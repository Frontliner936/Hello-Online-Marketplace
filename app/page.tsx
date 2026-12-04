"use client";

import { useEffect, useRef, useState } from "react";

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        document.getElementById("site-menu-toggle")?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <main className="site-shell">
      <div className="topbar">
        <div className="container topbar-inner">
          <span>Convenient online services, all in one place.</span>
          <span>Serving customers across Tanzania · Prices in TZS</span>
        </div>
      </div>

      <header className="container nav">
        <a className="brand" href="#" aria-label="KALO ONLINE EXPERTS home">
          <span className="brand-mark">K</span>
          <span>KALO <span style={{ color: "var(--green)" }}>EXPERTS</span></span>
        </a>
        <div className="nav-menu-wrap" ref={menuRef}>
          <button className="nav-menu-toggle" id="site-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="site-menu" aria-label={menuOpen ? "Close site menu" : "Open site menu"} onClick={() => setMenuOpen((open) => !open)}>
            <span aria-hidden="true">☰</span> MENU
          </button>
          <nav className="site-menu" id="site-menu" aria-label="Site menu" hidden={!menuOpen}>
            <a href="/services" onClick={() => setMenuOpen(false)}><span className="site-menu-icon" aria-hidden="true">▦</span><span>Services</span><span className="site-menu-arrow" aria-hidden="true">→</span></a>
            <a href="/experts" onClick={() => setMenuOpen(false)}><span className="site-menu-icon" aria-hidden="true">♙</span><span>TAZAMA WATOA HUDUMA</span><span className="site-menu-arrow" aria-hidden="true">→</span></a>
            <a href="/how-it-works" onClick={() => setMenuOpen(false)}><span className="site-menu-icon" aria-hidden="true">✓</span><span>How it works</span><span className="site-menu-arrow" aria-hidden="true">→</span></a>
            <a href="/about" onClick={() => setMenuOpen(false)}><span className="site-menu-icon" aria-hidden="true">i</span><span>About us</span><span className="site-menu-arrow" aria-hidden="true">→</span></a>
            <div className="site-menu-divider" role="separator" />
            <a href="/expert-login" onClick={() => setMenuOpen(false)}><span className="site-menu-icon" aria-hidden="true">✦</span><span>JIUNGE KAMA MTOA HUDUMA</span><span className="site-menu-arrow" aria-hidden="true">→</span></a>
            <a href="/expert-login?mode=signin" onClick={() => setMenuOpen(false)}><span className="site-menu-icon" aria-hidden="true">↪</span><span>INGIA MTOA HUDUMA</span><span className="site-menu-arrow" aria-hidden="true">→</span></a>
            <a href="/admin" onClick={() => setMenuOpen(false)}><span className="site-menu-icon" aria-hidden="true">▣</span><span>Admin Dashboard</span><span className="site-menu-arrow" aria-hidden="true">→</span></a>
          </nav>
        </div>
        <div className="nav-actions">
          <a className="expert-join-btn" href="/expert-login">JIUNGE KAMA MTOA HUDUMA</a>
          <a className="sign-in-btn" href="/expert-login?mode=signin">INGIA MTOA HUDUMA</a>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy-block">
            <div className="hero-actions">
              <a className="primary-btn" href="/services">TAZAMA HUDUMA ZOTE</a>
              <a className="secondary-btn" href="/how-it-works">How it works</a>
            </div>
            <div className="hero-note"><span className="trust-icon">✓</span><span><strong>Simple and convenient</strong> · Support for customers in Tanzania</span></div>
          </div>
          <div className="hero-art" aria-label="Illustration of a service order in progress">
            <div className="art-orbit" />
            <div className="float-chip one"><span className="float-icon">✦</span>Quality-focused support</div>
            <div className="art-card">
              <div className="art-card-top"><span>YOUR SERVICE REQUEST</span><span className="art-check">✓</span></div>
              <h3>One step closer.</h3>
              <p>Bring your task. We’ll help you move it forward.</p>
              <div className="progress"><span /></div>
              <div className="art-row"><span>Service support</span><strong>Made simple</strong></div>
            </div>
            <div className="float-chip two"><span className="float-icon">⌂</span>Made for Tanzania</div>
          </div>
        </div>
      </section>

      <section className="trust-strip" aria-label="Marketplace highlights">
        <div className="container trust-inner">
          <div className="trust-item"><span className="trust-icon">◇</span> A range of useful services</div>
          <div className="trust-item"><span className="trust-icon">◷</span> Convenient online requests</div>
          <div className="trust-item"><span className="trust-icon">◎</span> Tanzania-focused support</div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand">
              <a className="brand" href="#"><span className="brand-mark">K</span><span>KALO EXPERTS</span></a>
              <p>A convenient destination for practical online services in Tanzania.</p>
            </div>
            <div className="footer-links"><a href="/services">Services</a><a href="/experts">TAZAMA WATOA HUDUMA</a><a href="/how-it-works">How it works</a><a href="/about">About us</a><a href="/expert-login">JIUNGE KAMA MTOA HUDUMA</a><a href="/expert-login?mode=signin">INGIA MTOA HUDUMA</a><a className="footer-admin-btn" href="/admin">Admin Dashboard ↗</a></div>
          </div>
          <div className="footer-bottom">© {new Date().getFullYear()} KALO ONLINE EXPERTS. All rights reserved.</div>
        </div>
      </footer>
    </main>
  );
}
