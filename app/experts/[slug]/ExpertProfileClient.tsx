"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../../lib/supabase/client";
import { getWhatsAppUrl } from "../../../lib/whatsapp";
import { Expert, formatTzs, mapExpertDirectoryRecord } from "../data";

export default function ExpertProfileClient({ slug }: { slug: string }) {
  const [expert, setExpert] = useState<Expert | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadExpert = async () => {
      try {
        const supabase = createClient();
        const { data, error: directoryError } = await supabase.rpc("get_expert_directory");
        if (directoryError) throw directoryError;
        const records = Array.isArray(data) ? data.map(mapExpertDirectoryRecord).filter((item): item is Expert => item !== null) : [];
        if (active) setExpert(records.find((item) => item.userId === slug) || null);
      } catch {
        if (active) setError("We couldn't load this expert profile. Please refresh the page or try again later.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadExpert();
    return () => { active = false; };
  }, [slug]);

  if (loading) return <main className="directory-page"><div className="directory-state" role="status">Loading expert profile…</div></main>;
  if (error || !expert) return <main className="directory-page"><header className="directory-page-header"><a className="auth-brand" href="/"><span className="brand-mark">K</span><span>KALO <b>EXPERTS</b></span></a></header><section className="directory-not-found"><h1>{error ? "Profile unavailable" : "Expert not found"}</h1><p>{error || "This expert profile is not available."}</p><a className="expert-yellow-btn" href="/experts">View all experts →</a></section></main>;

  return (
    <main className="directory-page">
      <header className="directory-page-header">
        <a className="auth-brand" href="/" aria-label="KALO ONLINE EXPERTS home"><span className="brand-mark">K</span><span>KALO <b>EXPERTS</b></span></a>
        <a className="directory-back" href="/experts">TAZAMA WATOA HUDUMA</a>
      </header>
      <section className="expert-profile-hero">
        <a className="directory-back" href="/experts">← TAZAMA WATOA HUDUMA</a>
        <div className="expert-profile-identity">
          <span className="profile-big-avatar">{expert.name.split(" ").map((part) => part[0]).slice(0, 2).join("") || "KE"}</span>
          <div><span className="directory-kicker">REGISTERED KALO EXPERT</span><h1>{expert.name}</h1><p>{expert.skills.join(" · ") || "Skills not added yet"}</p></div>
        </div>
      </section>
      <section className="expert-profile-offers">
        <div className="profile-offer-column">
          <div className="directory-kicker">SERVICE OFFERS</div><h2>Services & prices</h2>
          {expert.offeredServices.length ? expert.offeredServices.map((item, index) => <div className="profile-price-row" key={`${item.name}-${index}`}><span className="profile-price-name">{item.name}<small className="profile-price-within">Within: {item.within || "Muda haujawekwa"}</small></span><strong>{formatTzs(item.price)}</strong></div>) : <p className="profile-empty">No service offers added yet.</p>}
        </div>
        <div className="profile-offer-column">
          <div className="directory-kicker">TEACHING OFFERS</div><h2>Teaching services & prices</h2>
          {expert.teachingServices.length ? expert.teachingServices.map((item, index) => <div className="profile-price-row" key={`${item.name}-${index}`}><span className="profile-price-name">{item.name}<small className="profile-price-within">Within: {item.within || "Muda haujawekwa"}</small></span><strong>{formatTzs(item.price)}</strong></div>) : <p className="profile-empty">No teaching offers added yet.</p>}
        </div>
      </section>
      <section className="profile-contact-card">
        <div>
          <span className="directory-kicker">CONTACT THE EXPERT</span><h2>{expert.name}</h2>
          {expert.canViewContacts
            ? <div className="profile-contact-details">{expert.phone ? <><a href={`tel:${expert.phone}`}>Phone: {expert.phone}</a>{getWhatsAppUrl(expert.phone) && <a className="whatsapp-chat-link" href={getWhatsAppUrl(expert.phone)!} target="_blank" rel="noopener noreferrer" aria-label={`Chat with ${expert.name} on WhatsApp`}>Chat via WhatsApp</a>}</> : <span>Phone not added</span>}{expert.email ? <a href={`mailto:${expert.email}`}>Email: {expert.email}</a> : <span>Email not added</span>}</div>
            : <p>Phone and email are visible to registered experts.</p>}
        </div>
        {expert.canViewContacts
          ? <a className="expert-yellow-btn" href="/experts">Back to directory</a>
          : <a className="expert-yellow-btn" href="/expert-login?mode=signin">Sign in as an expert</a>}
      </section>
    </main>
  );
}
