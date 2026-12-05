"use client";

import { useMemo, useState } from "react";
import type { AdminExpert, AdminFeedback, AdminOffer } from "./types";
import TestimonyManager from "./TestimonyManager";

type Tab = "Overview" | "Services" | "Expert details" | "Expert feedback" | "Testimony";
const tabs: Tab[] = ["Overview", "Services", "Expert details", "Expert feedback", "Testimony"];
const icons = ["▦", "◇", "♙", "✉", "★"];
const today = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Dar_es_Salaam",
}).format(new Date());
const formatTzs = (amount: number) => new Intl.NumberFormat("en-TZ", { style: "currency", currency: "TZS", maximumFractionDigits: 0 }).format(amount);
const formatDate = (value: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dar_es_Salaam" }).format(new Date(value));

function normalizeOffers(value: unknown): AdminOffer[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const item = entry as { name?: unknown; price?: unknown; within?: unknown };
    const name = typeof item.name === "string" ? item.name.trim() : "";
    const price = Number(item.price);
    const within = typeof item.within === "string" ? item.within.trim() : "";
    return name && Number.isFinite(price) && price > 0 ? [{ name, price, within }] : [];
  });
}

export default function AdminDashboard({ adminEmail, experts, feedback, dataError }: {
  adminEmail: string;
  experts: AdminExpert[];
  feedback: AdminFeedback[];
  dataError: string;
}) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [search, setSearch] = useState("");

  const services = useMemo(() => experts.flatMap((expert) => normalizeOffers(expert.offered_services).map((offer) => ({ expert, offer }))), [experts]);
  const teaching = useMemo(() => experts.flatMap((expert) => normalizeOffers(expert.teaching_services).map((offer) => ({ expert, offer }))), [experts]);
  const query = search.trim().toLocaleLowerCase();
  const filteredExperts = experts.filter((expert) => `${expert.full_name} ${expert.email || ""} ${expert.phone}`.toLocaleLowerCase().includes(query));
  const filteredServices = services.filter(({ expert, offer }) => `${offer.name} ${expert.full_name} ${expert.email || ""}`.toLocaleLowerCase().includes(query));
  const filteredTeaching = teaching.filter(({ expert, offer }) => `${offer.name} ${expert.full_name} ${expert.email || ""}`.toLocaleLowerCase().includes(query));

  const serviceTable = (heading: string, entries: typeof services, emptyText: string) => (
    <section className="admin-panel admin-table-panel">
      <div className="admin-panel-head"><div><h2>{heading}</h2><p>{entries.length} published offer{entries.length === 1 ? "" : "s"}</p></div></div>
      {entries.length ? <div className="admin-data-table-wrap"><table className="admin-data-table"><thead><tr><th>Service</th><th>Expert</th><th>Price</th><th>Within</th></tr></thead><tbody>{entries.map(({ expert, offer }, index) => <tr key={`${expert.user_id}-${offer.name}-${index}`}><td>{offer.name}</td><td><strong>{expert.full_name}</strong><small>{expert.email || "Email not available"}</small></td><td className="admin-price-cell">{formatTzs(offer.price)}</td><td>{offer.within || "Not set"}</td></tr>)}</tbody></table></div> : <p className="admin-empty">{emptyText}</p>}
    </section>
  );

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/"><span className="brand-mark">K</span><span>KALO <b>ADMIN</b></span></a>
        <div className="admin-side-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {tabs.map((item, index) => <button key={item} type="button" className={tab === item ? "selected" : ""} onClick={() => { setTab(item); setSearch(""); }}><span>{icons[index]}</span>{item}</button>)}
        </nav>
        <div className="admin-sidebar-bottom"><div className="admin-avatar">A</div><div><strong>{adminEmail}</strong><span>Administrator</span></div></div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar"><div><span className="admin-breadcrumb">Workspace /</span> <strong>{tab}</strong></div><a href="/" className="admin-view-site">View marketplace ↗</a></header>
        <div className="admin-content">
          <div className="admin-heading"><div><div className="admin-eyebrow">KALO ONLINE EXPERTS</div><h1>{tab === "Overview" ? "Good day, Admin" : tab}</h1><p>{tab === "Overview" ? "Live overview of registered experts, their offers, and feedback." : `Review ${tab.toLowerCase()} from the live expert directory.`}</p></div><span className="admin-date">{today}</span></div>
          {dataError && <div className="admin-data-error" role="alert"><strong>Some live data could not be loaded.</strong><span>{dataError}</span><small>Check that the admin workspace migration has been run in Supabase.</small></div>}

          {tab === "Overview" && <>
            <div className="admin-stats">
              <article><span className="stat-icon green">♙</span><span className="stat-label">Number of experts</span><strong>{experts.length}</strong><small>Registered expert accounts</small></article>
              <article><span className="stat-icon amber">◇</span><span className="stat-label">Services</span><strong>{services.length}</strong><small>Published service offers</small></article>
              <article><span className="stat-icon blue">▤</span><span className="stat-label">Teaching services</span><strong>{teaching.length}</strong><small>Published teaching offers</small></article>
              <article><span className="stat-icon violet">✉</span><span className="stat-label">Expert feedback</span><strong>{feedback.length}</strong><small>Messages sent to KALO admin</small></article>
            </div>
            <div className="admin-bottom-grid">
              <div className="admin-panel"><div className="admin-panel-head"><div><h2>Expert directory</h2><p>{experts.length} experts · {services.length + teaching.length} total offers</p></div><button className="admin-outline-btn" type="button" onClick={() => setTab("Expert details")}>View expert details →</button></div><p className="admin-empty">Use Expert details to review phone numbers and email addresses, or Services to compare each offer and price.</p></div>
              <div className="admin-panel admin-notice"><span className="notice-icon">✉</span><h2>Expert feedback</h2><p>{feedback.length ? `${feedback.length} message${feedback.length === 1 ? "" : "s"} received from experts.` : "No expert messages have been received yet."}</p><button className="admin-outline-btn" type="button" onClick={() => setTab("Expert feedback")}>Review messages →</button></div>
            </div>
          </>}

          {tab === "Services" && <>
            <div className="admin-filter-row"><label htmlFor="admin-service-search">Search services or expert</label><input id="admin-service-search" className="admin-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, service, email…" /></div>
            {serviceTable("Services and prices", filteredServices, "No service offers match this search.")}
            {serviceTable("Teaching services and prices", filteredTeaching, "No teaching offers match this search.")}
          </>}

          {tab === "Expert details" && <>
            <div className="admin-filter-row"><label htmlFor="admin-expert-search">Search expert details</label><input id="admin-expert-search" className="admin-search" type="search" value={search} onChange={(event) => setSearch(event.currentTarget.value)} placeholder="Name, email or phone…" /></div>
            <div className="admin-panel admin-table-panel"><div className="admin-panel-head"><div><h2>Expert details</h2><p>{filteredExperts.length} of {experts.length} experts</p></div></div>
              {filteredExperts.length ? <div className="admin-data-table-wrap"><table className="admin-data-table"><thead><tr><th>Name</th><th>Phone number</th><th>Email address</th><th>Offers</th></tr></thead><tbody>{filteredExperts.map((expert) => <tr key={expert.user_id}><td><strong>{expert.full_name || "KALO Expert"}</strong></td><td>{expert.phone || "Not provided"}</td><td>{expert.email || "Not provided"}</td><td>{normalizeOffers(expert.offered_services).length + normalizeOffers(expert.teaching_services).length}</td></tr>)}</tbody></table></div> : <p className="admin-empty">No expert details match this search.</p>}
            </div>
          </>}

          {tab === "Expert feedback" && <div className="admin-panel"><div className="admin-panel-head"><div><h2>Messages to KALO admin</h2><p>{feedback.length} message{feedback.length === 1 ? "" : "s"} from experts</p></div></div>
            {feedback.length ? <div className="admin-feedback-list">{feedback.map((item) => <article className="admin-feedback-card" key={item.id}><div className="admin-feedback-meta"><div><strong>{item.expert_name}</strong><a href={`mailto:${item.expert_email || ""}`}>{item.expert_email || "Email not available"}</a></div><time dateTime={item.created_at}>{formatDate(item.created_at)}</time></div><p>{item.message}</p></article>)}</div> : <p className="admin-empty">No expert messages have been received yet.</p>}
          </div>}

          {tab === "Testimony" && <TestimonyManager />}

          <footer className="admin-footer">© {new Date().getFullYear()} KALO ONLINE EXPERTS · Admin workspace <span>{dataError ? "Check Supabase admin setup" : "Live expert data connected"}</span></footer>
        </div>
      </section>
    </main>
  );
}
