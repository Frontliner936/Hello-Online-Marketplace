"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { Expert, formatTzs, mapExpertDirectoryRecord } from "../experts/data";

type PublicOffer = { expert: Expert; name: string; price: number; type: "Service" | "Teaching" };

export default function ServicesPage() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const supabase = createClient();
        const { data, error: directoryError } = await supabase.rpc("get_expert_directory");
        if (directoryError) throw directoryError;
        const records = Array.isArray(data)
          ? data.map(mapExpertDirectoryRecord).filter((expert): expert is Expert => expert !== null)
          : [];
        if (active) setExperts(records);
      } catch {
        if (active) setError("We couldn’t load registered experts’ offers. Please refresh and try again.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  const offers = useMemo<PublicOffer[]>(() => experts.flatMap((expert) => [
    ...expert.offeredServices.map((item) => ({ expert, name: item.name, price: item.price, type: "Service" as const })),
    ...expert.teachingServices.map((item) => ({ expert, name: item.name, price: item.price, type: "Teaching" as const })),
  ]), [experts]);

  return (
    <main className="directory-page">
      <header className="directory-page-header">
        <a className="auth-brand" href="/" aria-label="KALO ONLINE EXPERTS home"><span className="brand-mark">K</span><span>KALO <b>EXPERTS</b></span></a>
        <a className="directory-back" href="/experts">TAZAMA WATOA HUDUMA ↗</a>
      </header>
      <section className="directory-hero">
        <span className="directory-hero-mark" aria-hidden="true">K</span>
        <span className="directory-kicker">LIVE OFFERS FROM REGISTERED EXPERTS</span>
        <h1>TAZAMA HUDUMA ZOTE</h1>
        <p>Browse services and teaching offers shared by registered experts, compare their prices, and contact the expert directly.</p>
        <div className="directory-total">{loading ? "Loading offers…" : `${offers.length} offer${offers.length === 1 ? "" : "s"}`}</div>
      </section>
      <section className="directory-list">
        <div className="directory-list-heading"><div><span className="directory-kicker">SERVICES & PRICES</span><h2>Choose an offer</h2></div><a className="directory-outline-btn" href="/expert-login">JIUNGE MTOA HUDUMA</a></div>
        {loading && <div className="directory-state" role="status">Loading registered experts’ offers…</div>}
        {error && <div className="directory-state directory-state-error" role="alert">{error}</div>}
        {!loading && !error && offers.length === 0 && <div className="directory-state">There are no published expert offers yet. Please check back soon.</div>}
        {!loading && !error && offers.length > 0 && <div className="public-services-grid">{offers.map((offer, index) => (
          <article className="public-service-card" key={`${offer.expert.userId}-${offer.type}-${offer.name}-${index}`}>
            <span className="public-service-type">{offer.type}</span>
            <h3>{offer.name}</h3>
            <strong className="public-service-price">{formatTzs(offer.price)}</strong>
            <div className="public-service-expert"><span>PROVIDED BY</span><a href={`/experts/${offer.expert.userId}`}>{offer.expert.name} <span aria-hidden="true">↗</span></a></div>
            {offer.expert.phone ? <a className="public-service-contact" href={`tel:${offer.expert.phone}`}>Call {offer.expert.phone}</a> : <span className="public-service-no-phone">Expert has not added a phone number.</span>}
          </article>
        ))}</div>}
      </section>
    </main>
  );
}
