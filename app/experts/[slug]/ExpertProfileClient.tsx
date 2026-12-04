"use client";

import { useEffect, useState } from "react";
import { demoExperts, Expert, formatTzs, slugify } from "../data";

export default function ExpertProfileClient({ slug }: { slug: string }) {
  const [expert, setExpert] = useState<Expert | null>(demoExperts.find((item) => slugify(item.name) === slug) || null);

  useEffect(() => {
    const saved = sessionStorage.getItem("kalo-registered-experts");
    if (saved) {
      const registered = JSON.parse(saved) as Expert[];
      const match = registered.find((item) => slugify(item.name) === slug);
      if (match) setExpert(match);
    }
  }, [slug]);

  if (!expert) return <main className="directory-page"><header className="directory-page-header"><a className="auth-brand" href="/"><span className="brand-mark">K</span><span>KALO <b>EXPERTS</b></span></a></header><section className="directory-not-found"><h1>Expert not found</h1><p>This expert profile is not available.</p><a className="expert-yellow-btn" href="/experts">View all experts →</a></section></main>;

  return <main className="directory-page"><header className="directory-page-header"><a className="auth-brand" href="/" aria-label="KALO ONLINE EXPERTS home"><span className="brand-mark">K</span><span>KALO <b>EXPERTS</b></span></a><a className="directory-back" href="/experts">All experts ↗</a></header><section className="expert-profile-hero"><a className="directory-back" href="/experts">← Back to Watoa Huduma / Experts</a><div className="expert-profile-identity"><span className="profile-big-avatar">{expert.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><div><span className="directory-kicker">KALO VERIFIED EXPERT</span><h1>{expert.name}</h1><p>{expert.skills.join(" · ")}</p><small>{expert.phone}</small></div></div></section><section className="expert-profile-offers"><div className="profile-offer-column"><div className="directory-kicker">SERVICE OFFERS</div><h2>Services & prices</h2>{expert.offeredServices.length ? expert.offeredServices.map((item) => <div className="profile-price-row" key={item.name}><span>{item.name}</span><strong>{formatTzs(item.price)}</strong></div>) : <p className="profile-empty">No service offers published yet.</p>}</div><div className="profile-offer-column"><div className="directory-kicker">TEACHING OFFERS</div><h2>Teaching services & prices</h2>{expert.teachingServices.length ? expert.teachingServices.map((item) => <div className="profile-price-row" key={item.name}><span>{item.name}</span><strong>{formatTzs(item.price)}</strong></div>) : <p className="profile-empty">No teaching offers published yet.</p>}</div></section><section className="profile-contact-card"><div><span className="directory-kicker">READY TO START?</span><h2>Request help from {expert.name.split(" ")[0]}</h2><p>Choose an offer above and KALO will help you begin the request.</p></div><a className="expert-yellow-btn" href="/experts">Request this expert ↗</a></section></main>;
}
