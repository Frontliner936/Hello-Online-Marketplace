"use client";

export default function Home() {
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
        <nav className="nav-links" aria-label="Main navigation">
          <a href="/services">Services</a>
          <a href="/experts">Watoa Huduma / Experts</a>
          <a href="/how-it-works">How it works</a>
          <a href="/about">About us</a>
        </nav>
        <div className="nav-actions">
          <a className="expert-join-btn" href="/expert-login">Join as expert <span aria-hidden="true">↗</span></a>
          <a className="nav-cta" href="/services">Explore services <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR EVERYDAY SERVICES, SIMPLIFIED</div>
            <h1>KALO ONLINE<br /><span>EXPERTS.</span></h1>
            <p className="hero-copy">Get practical help with career documents, creative work and everyday document services — conveniently, in one place.</p>
            <div className="hero-actions">
              <a className="primary-btn" href="/services">Explore our services <span aria-hidden="true">↗</span></a>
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
            <div className="footer-links"><a href="/services">Services</a><a href="/how-it-works">How it works</a><a href="/about">About us</a><a className="footer-admin-btn" href="/admin">Admin Dashboard ↗</a></div>
          </div>
          <div className="footer-bottom">© {new Date().getFullYear()} KALO ONLINE EXPERTS. All rights reserved.</div>
        </div>
      </footer>
    </main>
  );
}
