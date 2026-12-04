"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import "./home.css";

type Service = { name: string; category: string; icon: string; description: string };

const services: Service[] = [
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

const demoRequests = [
  { service: "ATS CV", note: "Draft shared for your review" },
  { service: "Business Profile", note: "Layout and wording in progress" },
  { service: "Graphic Design", note: "Event poster ready to download" },
  { service: "Ajira Portal Assistance", note: "Profile steps explained" },
];
const stages = ["Received", "In progress", "Delivered"];

const steps = [
  { title: "Choose a service", text: "Browse the catalogue and pick the service that matches what you need." },
  { title: "Send your request", text: "Share the details and any documents the service needs." },
  { title: "Track it to delivery", text: "Follow progress and receive the finished work in your customer account." },
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("All services");
  const [search, setSearch] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [demoIndex, setDemoIndex] = useState(0);
  const [stage, setStage] = useState(0);

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase();
    return services.filter((service) => {
      const matchesCategory = activeCategory === "All services" || service.category === activeCategory;
      const matchesSearch = !term || `${service.name} ${service.description} ${service.category}`.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  // Condense the nav once the page scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hero demo: walk each sample request through its stages, then move to the next one.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setStage((current) => {
        if (current < stages.length - 1) return current + 1;
        setDemoIndex((index) => (index + 1) % demoRequests.length);
        return 0;
      });
    }, 1900);
    return () => window.clearInterval(timer);
  }, []);

  // Reveal sections as they scroll into view.
  useEffect(() => {
    document.documentElement.classList.add("reveal-ready");
    const targets = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.18 },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  // Sliding highlight behind the active category button.
  const rowRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const measure = () => {
      const button = rowRef.current?.querySelector<HTMLButtonElement>(`[data-category="${activeCategory}"]`);
      if (button) setPill({ left: button.offsetLeft, width: button.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeCategory]);

  const demo = demoRequests[demoIndex];

  return (
    <main className="home">
      <header className={`home-nav ${scrolled ? "is-condensed" : ""}`}>
        <div className="home-wrap home-nav-inner">
          <a className="home-brand" href="#top" aria-label="Hello Online Marketplace home">
            <span className="brand-mark">H</span>
            <span>Hello Online</span>
          </a>
          <nav className="home-links" aria-label="Main navigation">
            <a href="#services">Services</a>
            <a href="#how-it-works">How it works</a>
            <a href="#about">About</a>
          </nav>
          <a className="home-btn home-btn-solid home-nav-cta" href="#services">Browse services</a>
        </div>
      </header>

      <section className="home-hero" id="top">
        <div className="hero-band" aria-hidden="true"><span /><span /><span /></div>
        <div className="home-wrap home-hero-grid">
          <div className="hero-text">
            <p className="hero-place">Online services for customers across Tanzania</p>
            <h1 className="hero-title">
              <span className="line"><span>Your needs.</span></span>
              <span className="line"><span>Our services.</span></span>
              <span className="line"><span>One marketplace.</span></span>
            </h1>
            <p className="hero-lede">Request help with CVs, cover letters, design work and official application steps, all from one place, with prices in TZS.</p>
            <div className="hero-actions">
              <a className="home-btn home-btn-solid" href="#services">Browse services</a>
              <a className="home-btn home-btn-ghost" href="#how-it-works">See how it works</a>
            </div>
          </div>

          <figure className="hero-demo" aria-label="Example of a service request moving from received to delivered">
            <div className="demo-card">
              <div className="demo-head">
                <span className="demo-id">Request HOM-10{48 + demoIndex}</span>
                <span className={`demo-status s${stage}`}>{stages[stage]}</span>
              </div>
              <div className="demo-body" key={demoIndex}>
                <h2>{demo.service}</h2>
                <p>{demo.note}</p>
              </div>
              <ol className="demo-track">
                {stages.map((label, index) => (
                  <li key={label} className={index <= stage ? "done" : ""}>
                    <span className="dot" />
                    {label}
                  </li>
                ))}
              </ol>
              <div className="demo-bar"><span style={{ transform: `scaleX(${(stage + 1) / stages.length})` }} /></div>
            </div>
            <figcaption>Sample request for illustration</figcaption>
          </figure>
        </div>
      </section>

      <section className="home-facts" aria-label="Marketplace highlights">
        <div className="home-wrap facts-grid">
          <p><strong>10 services</strong> across career, design, documents and business</p>
          <p><strong>Prices in TZS</strong> shown before you request anything</p>
          <p><strong>Official documents</strong> come only from government offices. We guide you through the steps.</p>
        </div>
      </section>

      <section className="home-section" id="services">
        <div className="home-wrap">
          <div className="services-head" data-reveal>
            <div>
              <h2 className="home-h2">Explore our services</h2>
              <p className="home-sub">Pick a category or search for what you need.</p>
            </div>
            <label className="home-search">
              <span aria-hidden="true">⌕</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search services" aria-label="Search services" />
            </label>
          </div>

          <div className="cat-row" ref={rowRef} aria-label="Filter services by category">
            <span className="cat-pill" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} aria-hidden="true" />
            {categories.map((category) => (
              <button
                key={category}
                data-category={category}
                className={`cat-btn ${activeCategory === category ? "active" : ""}`}
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="svc-grid" key={`${activeCategory}|${search.trim().toLowerCase()}`}>
            {filteredServices.map((service, index) => (
              <article className="svc-card" key={service.name} style={{ ["--i" as string]: index }}>
                <div className="svc-icon" aria-hidden="true">{service.icon}</div>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <div className="svc-foot">
                  <span>{service.category}</span>
                  <a href="#about">Request service</a>
                </div>
              </article>
            ))}
            {filteredServices.length === 0 && (
              <div className="svc-empty">
                No services match “{search}”. Try a shorter word or choose <button onClick={() => { setSearch(""); setActiveCategory("All services"); }}>All services</button>.
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="home-section home-how" id="how-it-works">
        <div className="home-wrap" data-reveal>
          <h2 className="home-h2">Getting started is easy</h2>
          <p className="home-sub">Three steps from choosing a service to receiving your finished work.</p>
          <ol className="how-steps">
            {steps.map((step, index) => (
              <li key={step.title} style={{ ["--i" as string]: index }}>
                <span className="how-num">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="home-section" id="about">
        <div className="home-wrap">
          <div className="home-cta" data-reveal>
            <div>
              <h2>Useful services in one convenient place</h2>
              <p>Hello Online Marketplace is being prepared for customers in Tanzania. Online ordering and payments open in the next stage of development.</p>
            </div>
            <a className="home-btn home-btn-light" href="#services">Browse services</a>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <div className="home-wrap">
          <div className="footer-main">
            <div className="footer-brand">
              <a className="home-brand" href="#top"><span className="brand-mark">H</span><span>Hello Online</span></a>
              <p>Your needs. Our services. One marketplace. Practical online services for customers in Tanzania.</p>
            </div>
            <div className="footer-links">
              <a href="#services">Services</a>
              <a href="#how-it-works">How it works</a>
              <a href="#about">About us</a>
              <a className="footer-admin-btn" href="/admin">Admin dashboard</a>
            </div>
          </div>
          <div className="footer-bottom">© {new Date().getFullYear()} Hello Online Marketplace. All rights reserved.</div>
        </div>
      </footer>
    </main>
  );
}
