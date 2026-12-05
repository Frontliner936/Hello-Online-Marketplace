"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { getWhatsAppUrl } from "../../lib/whatsapp";
import { Expert, formatTzs, mapExpertDirectoryRecord } from "../experts/data";
import ServiceRequestForm from "./ServiceRequestForm";

type PublicOffer = { expert: Expert; name: string; price: number; within?: string; type: "Service" | "Teaching"; questions: string[] };
type OfferGroup = { name: string; offers: PublicOffer[]; providerCount: number; startingPrice: number; hasPriceRange: boolean };

function groupOffers(offers: PublicOffer[]): OfferGroup[] {
  const groups = new Map<string, PublicOffer[]>();
  offers.forEach((offer) => {
    const key = offer.name.trim().toLocaleLowerCase();
    groups.set(key, [...(groups.get(key) || []), offer]);
  });
  return Array.from(groups.values()).map((items) => ({
    name: items[0].name,
    offers: items,
    providerCount: new Set(items.map((offer) => offer.expert.userId)).size,
    startingPrice: Math.min(...items.map((offer) => offer.price)),
    hasPriceRange: new Set(items.map((offer) => offer.price)).size > 1,
  }));
}

export default function ServicesPage() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOffer, setSelectedOffer] = useState<PublicOffer | null>(null);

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
    ...expert.offeredServices.map((item) => ({ expert, name: item.name, price: item.price, within: item.within, type: "Service" as const, questions: item.questions || [] })),
    ...expert.teachingServices.map((item) => ({ expert, name: item.name, price: item.price, within: item.within, type: "Teaching" as const, questions: item.questions || [] })),
  ]), [experts]);

  const filteredOffers = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return offers;
    return offers.filter((offer) =>
      `${offer.name} ${offer.expert.name} ${offer.type} ${offer.price} ${offer.within || ""}`.toLocaleLowerCase().includes(query),
    );
  }, [offers, searchQuery]);
  const serviceGroups = useMemo(() => groupOffers(filteredOffers.filter((offer) => offer.type === "Service")), [filteredOffers]);
  const teachingGroups = useMemo(() => groupOffers(filteredOffers.filter((offer) => offer.type === "Teaching")), [filteredOffers]);

  const renderGroups = (groups: OfferGroup[]) => <div className="public-service-groups">{groups.map((group) => (
    <details className="public-service-category" key={group.name.toLocaleLowerCase()}>
      <summary>
        <span className="public-service-category-name">{group.name}</span>
        <span className="public-service-category-price">{group.hasPriceRange ? `Kuanzia ${formatTzs(group.startingPrice)}` : formatTzs(group.startingPrice)}</span>
        <span className="public-service-provider-count">{group.providerCount} {group.providerCount === 1 ? "mtoa huduma" : "watoa huduma"}</span>
        <span className="public-service-category-arrow" aria-hidden="true">⌄</span>
      </summary>
      <div className="public-service-providers">{group.offers.map((offer, index) => (
        <article className="public-service-provider" key={`${offer.expert.userId}-${offer.name}-${index}`}>
          <div className="public-service-provider-identity">
            <span className="public-service-provider-label">MTOA HUDUMA</span>
            <a href={`/experts/${offer.expert.userId}`}>{offer.expert.name} ↗</a>
            {offer.expert.canViewContacts
              ? offer.expert.phone
                ? <>
                    <a className="public-service-contact" href={`tel:${offer.expert.phone}`}>Piga: {offer.expert.phone}</a>
                    {getWhatsAppUrl(offer.expert.phone) && <a className="whatsapp-chat-link" href={getWhatsAppUrl(offer.expert.phone)!} target="_blank" rel="noopener noreferrer" aria-label={`Chat with ${offer.expert.name} on WhatsApp`}>Chat via WhatsApp</a>}
                  </>
                : <span className="public-service-no-phone">Namba haijawekwa</span>
              : <span className="public-service-no-phone">Use the request form to send your answers to the expert on WhatsApp.</span>}
            <button className="service-request-button" type="button" onClick={() => setSelectedOffer(offer)}>Jaza fomu ya ombi</button>
          </div>
          <div className="public-service-provider-terms"><span><small>BEI</small><strong>{formatTzs(offer.price)}</strong></span><span><small>MUDA WA KUKAMILISHA</small><strong>{offer.within ? `Within ${offer.within}` : "Muda haujawekwa"}</strong></span></div>
        </article>
      ))}</div>
    </details>
  ))}</div>;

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
        <p>Browse services and teaching offers shared by registered experts, compare their prices, and open an expert profile. Contact details are shown to registered experts.</p>
        <div className="directory-total">{loading ? "Loading offers…" : `${offers.length} offer${offers.length === 1 ? "" : "s"}`}</div>
      </section>
      <section className="directory-list">
        <div className="directory-list-heading"><div><span className="directory-kicker">SERVICES & PRICES</span><h2>Choose an offer</h2></div><a className="directory-outline-btn" href="/expert-login?mode=signin">INGIA MTOA HUDUMA</a></div>
        {!loading && !error && offers.length > 0 && <div className="public-services-search-wrap">
          <label className="public-services-search-label" htmlFor="public-services-search">TAFUTA HUDUMA</label>
          <input className="public-services-search" id="public-services-search" type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Tafuta huduma, bei au jina la mtoa huduma…" />
          <span className="public-services-search-count" aria-live="polite">Inaonyesha {filteredOffers.length} kati ya {offers.length} huduma</span>
        </div>}
        {loading && <div className="directory-state" role="status">Loading registered experts’ offers…</div>}
        {error && <div className="directory-state directory-state-error" role="alert">{error}</div>}
        {!loading && !error && offers.length === 0 && <div className="directory-state">There are no published expert offers yet. Please check back soon.</div>}
        {!loading && !error && offers.length > 0 && filteredOffers.length === 0 && <div className="directory-state" role="status">Hakuna huduma iliyopatikana kwa utafutaji huo. Jaribu neno jingine.</div>}
        {!loading && !error && filteredOffers.length > 0 && <>
          {serviceGroups.length > 0 && <section className="public-service-section"><div className="public-service-section-heading"><span className="directory-kicker">HUDUMA ZA KAWAIDA</span><h2>Chagua aina ya huduma</h2></div>{renderGroups(serviceGroups)}</section>}
          {teachingGroups.length > 0 && <section className="public-service-section"><div className="public-service-section-heading"><span className="directory-kicker">HUDUMA ZA MAFUNZO</span><h2>Chagua huduma ya mafunzo</h2></div>{renderGroups(teachingGroups)}</section>}
        </>}
      </section>
      {selectedOffer && <ServiceRequestForm offer={{ expertUserId: selectedOffer.expert.userId, expertName: selectedOffer.expert.name, name: selectedOffer.name, price: selectedOffer.price, within: selectedOffer.within, type: selectedOffer.type, questions: selectedOffer.questions }} onClose={() => setSelectedOffer(null)} />}
    </main>
  );
}
