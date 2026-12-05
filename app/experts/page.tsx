"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { getWhatsAppUrl } from "../../lib/whatsapp";
import { Expert, formatTzs, mapExpertDirectoryRecord } from "./data";

export default function ExpertsPage() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadExperts = async () => {
      try {
        const supabase = createClient();
        const { data, error: directoryError } = await supabase.rpc("get_expert_directory");
        if (directoryError) throw directoryError;
        const records = Array.isArray(data) ? data.map(mapExpertDirectoryRecord).filter((expert): expert is Expert => expert !== null) : [];
        if (active) setExperts(records);
      } catch {
        if (active) setError("We couldn't load the shared expert directory. Please refresh the page or try again later.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadExperts();
    return () => { active = false; };
  }, []);

  return (
    <main className="directory-page">
      <header className="directory-page-header">
        <a className="auth-brand" href="/" aria-label="KALO ONLINE EXPERTS home"><span className="brand-mark">K</span><span>KALO <b>EXPERTS</b></span></a>
        <a className="directory-back" href="/">Back to home ↗</a>
      </header>
      <section className="directory-hero">
        <span className="directory-hero-mark">K</span>
        <span className="directory-kicker">KALO ONLINE EXPERTS NETWORK</span>
        <h1>TAZAMA WATOA HUDUMA</h1>
        <p>Meet registered service providers and teachers. Compare skills, services, teaching offers, and prices.</p>
        <div className="directory-total">{loading ? "Loading registered experts…" : `${experts.length} registered expert${experts.length === 1 ? "" : "s"}`}</div>
      </section>
      <section className="directory-list">
        <div className="directory-list-heading">
          <div><span className="directory-kicker">DISCOVER YOUR EXPERT</span><h2>Choose who can help you</h2></div>
          <a className="directory-outline-btn" href="/expert-login?mode=signin">INGIA MTOA HUDUMA</a>
        </div>
        {error && <div className="directory-state directory-state-error" role="alert">{error}</div>}
        {!loading && !error && experts.length === 0 && <div className="directory-state">No expert profiles are available yet. Expert accounts are authorized by the site administrator.</div>}
        <div className="directory-page-grid">
          {experts.map((expert) => (
            <article className="directory-page-card" key={expert.userId}>
              <div className="directory-expert-heading">
                <span className="directory-avatar">{expert.name.split(" ").map((part) => part[0]).slice(0, 2).join("") || "KE"}</span>
                <div className="directory-page-card-body">
                  <strong><a className="directory-expert-name" href={`/experts/${expert.userId}`}>{expert.name}</a></strong>
                  <small>{expert.skills.join(" · ") || "Skills not added yet"}</small>
                  <a className="directory-profile-link" href={`/experts/${expert.userId}`}>View full profile <span aria-hidden="true">→</span></a>
                </div>
              </div>
              <div className="directory-offer-groups">
                <section>
                  <h3>Services & prices</h3>
                  {expert.offeredServices.length ? expert.offeredServices.map((item, index) => <div className="directory-offer-row" key={`${item.name}-${index}`}><span>{item.name}</span><strong>{formatTzs(item.price)}</strong></div>) : <p className="directory-offer-empty">No service offers yet.</p>}
                </section>
                <section>
                  <h3>Teaching & prices</h3>
                  {expert.teachingServices.length ? expert.teachingServices.map((item, index) => <div className="directory-offer-row" key={`${item.name}-${index}`}><span>{item.name}</span><strong>{formatTzs(item.price)}</strong></div>) : <p className="directory-offer-empty">No teaching offers yet.</p>}
                </section>
              </div>
              <div className="directory-card-contact">
                {expert.canViewContacts ? <>
                  <span className="directory-contact-label">EXPERT CONTACT</span>
                  {expert.phone ? <><a href={`tel:${expert.phone}`}>Phone: {expert.phone}</a>{getWhatsAppUrl(expert.phone) && <a className="whatsapp-chat-link" href={getWhatsAppUrl(expert.phone)!} target="_blank" rel="noopener noreferrer" aria-label={`Chat with ${expert.name} on WhatsApp`}>Chat via WhatsApp</a>}</> : <span>Phone not added</span>}
                  {expert.email ? <a href={`mailto:${expert.email}`}>Email: {expert.email}</a> : <span>Email not added</span>}
                </> : <span>Phone and email are visible to registered experts.</span>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
