"use client";

import { useEffect, useMemo, useState } from "react";

type CatalogItem = { name: string; price: number };
type Expert = { name: string; email: string; phone: string; skills: string[]; offeredServices: CatalogItem[]; teachingServices: CatalogItem[] };

const demoExperts: Expert[] = [
  { name: "Amina Joseph", email: "amina@example.com", phone: "+255 712 000 001", skills: ["CV writing", "Career coaching"], offeredServices: [{ name: "ATS CV writing", price: 35000 }, { name: "Cover letter", price: 20000 }], teachingServices: [{ name: "Learn professional CV writing", price: 50000 }] },
  { name: "Baraka Hassan", email: "baraka@example.com", phone: "+255 754 000 002", skills: ["Graphic design", "Branding"], offeredServices: [{ name: "Logo design", price: 50000 }, { name: "Social media poster", price: 25000 }], teachingServices: [{ name: "Learn Canva design", price: 40000 }] },
];

const formatTzs = (amount: number) => new Intl.NumberFormat("en-TZ", { style: "currency", currency: "TZS", maximumFractionDigits: 0 }).format(amount);

const services = [
  { name: "ATS CV", category: "Career", icon: "▤", description: "A clear, professional CV structured to be easy for applicant tracking systems and recruiters to read." },
  { name: "Cover Letter", category: "Career", icon: "✉", description: "A tailored cover letter that introduces your strengths and connects them to the role." },
  { name: "Job Application Assistance", category: "Career", icon: "↗", description: "Practical support preparing and submitting job applications using the employer's stated process." },
  { name: "Graphic Design", category: "Creative", icon: "✳", description: "Clean visual designs for business, events, social media and personal projects." },
  { name: "NIDA Assistance", category: "Document Support", icon: "▣", description: "Guidance with the official NIDA process and help understanding the required steps and documents." },
  { name: "TIN Application Assistance", category: "Document Support", icon: "⌑", description: "Guidance on the official TRA TIN application process and the information you may need." },
  { name: "Birth Certificate Assistance", category: "Document Support", icon: "▧", description: "Guidance on the official birth registration and certificate application process." },
  { name: "Ajira Portal Assistance", category: "Career", icon: "◎", description: "Help understanding registration, profile completion and application steps on the Ajira Portal." },
  { name: "Business Profile", category: "Business", icon: "▥", description: "A polished business profile that explains your organisation, services and value." },
  { name: "Document Typing", category: "Document Support", icon: "⌨", description: "Accurate typing and formatting for letters, reports, forms and other documents." },
];

const categories = ["All services", "Career", "Creative", "Document Support", "Business"];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("All services");
  const [search, setSearch] = useState("");
  const [experts, setExperts] = useState<Expert[]>(demoExperts);
  const [selectedExpert, setSelectedExpert] = useState<Expert | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("kalo-registered-experts");
    if (saved) {
      const registered = JSON.parse(saved) as Expert[];
      setExperts([...demoExperts, ...registered.filter((expert) => expert.name && !demoExperts.some((demo) => demo.email === expert.email))]);
    }
  }, []);

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase();
    return services.filter((service) => {
      const matchesCategory = activeCategory === "All services" || service.category === activeCategory;
      const matchesSearch = !term || `${service.name} ${service.description} ${service.category}`.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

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
          <a href="#services">Services</a>
          <a href="#experts">Watoa Huduma / Experts</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About</a>
        </nav>
        <div className="nav-actions">
          <a className="expert-join-btn" href="/expert-login">Join as expert <span aria-hidden="true">↗</span></a>
          <a className="nav-cta" href="#services">Explore services <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR EVERYDAY SERVICES, SIMPLIFIED</div>
            <h1>KALO ONLINE<br /><span>EXPERTS.</span></h1>
            <p className="hero-copy">Get practical help with career documents, creative work and everyday document services — conveniently, in one place.</p>
            <div className="hero-actions">
              <a className="primary-btn" href="#services">Explore our services <span aria-hidden="true">↗</span></a>
              <a className="secondary-btn" href="#how-it-works">How it works</a>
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

      <section className="section" id="services">
        <div className="container">
          <div className="section-head">
            <div>
              <div className="section-kicker">WHAT WE CAN HELP WITH</div>
              <h2>Explore our services</h2>
              <p className="section-sub">Choose the service you need. We’re building a simple process to help you request support and follow your order.</p>
            </div>
            <label className="search-wrap">
              <span aria-hidden="true">⌕</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search services..." aria-label="Search services" />
            </label>
          </div>

          <div className="category-row" aria-label="Filter services by category">
            {categories.map((category) => (
              <button key={category} className={`category-btn ${activeCategory === category ? "active" : ""}`} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}>
                {category}
              </button>
            ))}
          </div>

          <div className="service-grid">
            {filteredServices.map((service) => (
              <article className="service-card" key={service.name}>
                <div className="service-icon" aria-hidden="true">{service.icon}</div>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <div className="service-bottom">
                  <span className="service-tag">{service.category}</span>
                  <a className="text-link" href="#ordering">Request service <span aria-hidden="true">→</span></a>
                </div>
              </article>
            ))}
            {filteredServices.length === 0 && <div className="empty-state">No services match that search. Try another keyword or category.</div>}
          </div>
        </div>
      </section>

      <section className="section experts-section" id="experts">
        <div className="container">
          <div className="section-head experts-heading">
            <div>
              <div className="section-kicker">FIND THE RIGHT PERSON</div>
              <h2>Watoa Huduma / Experts</h2>
              <p className="section-sub">Browse registered experts, compare their prices, and choose the service or teaching offer that fits your needs.</p>
            </div>
            <span className="experts-count">{experts.length} registered experts</span>
          </div>
          <div className="experts-grid">
            {experts.map((expert) => <button className={`expert-directory-card ${selectedExpert?.email === expert.email ? "selected" : ""}`} type="button" key={`${expert.name}-${expert.email}`} onClick={() => setSelectedExpert(expert)}><span className="directory-avatar">{expert.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span className="directory-card-main"><strong>{expert.name}</strong><small>{expert.skills.slice(0, 3).join(" · ") || "Registered KALO expert"}</small><span className="directory-card-meta">{expert.offeredServices.length} services · {expert.teachingServices.length} teaching offers</span></span><span className="directory-arrow">→</span></button>)}
          </div>
          {selectedExpert && <article className="expert-detail-card" aria-live="polite"><div className="expert-detail-top"><div><span className="section-kicker">EXPERT PROFILE</span><h3>{selectedExpert.name}</h3><p>{selectedExpert.skills.join(" · ")}</p></div><button type="button" onClick={() => setSelectedExpert(null)} aria-label="Close expert details">×</button></div><div className="expert-detail-columns"><div><h4>Services & prices</h4>{selectedExpert.offeredServices.length ? selectedExpert.offeredServices.map((item) => <div className="public-offer-row" key={item.name}><span>{item.name}</span><strong>{formatTzs(item.price)}</strong></div>) : <p className="detail-empty">No services published yet.</p>}</div><div><h4>Teaching services & prices</h4>{selectedExpert.teachingServices.length ? selectedExpert.teachingServices.map((item) => <div className="public-offer-row" key={item.name}><span>{item.name}</span><strong>{formatTzs(item.price)}</strong></div>) : <p className="detail-empty">No teaching services published yet.</p>}</div></div><a className="primary-btn detail-request" href="#ordering">Request from {selectedExpert.name.split(" ")[0]} ↗</a></article>}
        </div>
      </section>

      <section className="section how-section" id="how-it-works">
        <div className="container">
          <div className="section-kicker">A SIMPLE PROCESS</div>
          <h2>Getting started is easy</h2>
          <p className="section-sub">The marketplace is being built to make service requests clear from the first step to delivery.</p>
          <div className="steps-grid">
            <article className="step"><div className="step-num">01</div><h3>Choose a service</h3><p>Explore the catalogue and identify the service that matches what you need.</p></article>
            <article className="step"><div className="step-num">02</div><h3>Send your request</h3><p>Share the details and any documents needed for the selected service.</p></article>
            <article className="step"><div className="step-num">03</div><h3>Track the progress</h3><p>Follow your request and receive the completed work through your customer account.</p></article>
          </div>
        </div>
      </section>

      <section className="section" id="about">
        <div className="container">
          <div className="cta-panel" id="ordering">
            <div>
              <h2>Useful services. One convenient place.</h2>
              <p>KALO ONLINE EXPERTS is being prepared for customers in Tanzania.<br />Online ordering and payments will be enabled in the next development stage.</p>
            </div>
            <a className="secondary-btn" href="#services">Browse services ↗</a>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand">
              <a className="brand" href="#"><span className="brand-mark">K</span><span>KALO EXPERTS</span></a>
              <p>A convenient destination for practical online services in Tanzania.</p>
            </div>
            <div className="footer-links"><a href="#services">Services</a><a href="#how-it-works">How it works</a><a href="#about">About us</a><a className="footer-admin-btn" href="/admin">Admin Dashboard ↗</a></div>
          </div>
          <div className="footer-bottom">© {new Date().getFullYear()} KALO ONLINE EXPERTS. All rights reserved.</div>
        </div>
      </footer>
    </main>
  );
}
