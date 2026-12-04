"use client";

import { useEffect, useState } from "react";
import { demoExperts, Expert, slugify } from "./data";

export default function ExpertsPage() {
  const [experts, setExperts] = useState<Expert[]>(demoExperts);

  useEffect(() => {
    const saved = sessionStorage.getItem("kalo-registered-experts");
    if (saved) {
      const registered = JSON.parse(saved) as Expert[];
      setExperts([...demoExperts, ...registered.filter((expert) => expert.name && !demoExperts.some((demo) => demo.email === expert.email))]);
    }
  }, []);

  return <main className="directory-page"><header className="directory-page-header"><a className="auth-brand" href="/" aria-label="KALO ONLINE EXPERTS home"><span className="brand-mark">K</span><span>KALO <b>EXPERTS</b></span></a><a className="directory-back" href="/">Back to home ↗</a></header><section className="directory-hero"><span className="directory-hero-mark">K</span><span className="directory-kicker">KALO ONLINE EXPERTS NETWORK</span><h1>Watoa Huduma <span>/ Experts</span></h1><p>Meet trusted service providers and teachers. Choose an expert to see their skills, services, and exact prices.</p><div className="directory-total">{experts.length} registered experts</div></section><section className="directory-list"><div className="directory-list-heading"><div><span className="directory-kicker">DISCOVER YOUR EXPERT</span><h2>Choose who can help you</h2></div><a className="directory-outline-btn" href="/expert-login">Join as expert ↗</a></div><div className="directory-page-grid">{experts.map((expert) => <a className="directory-page-card" href={`/experts/${slugify(expert.name)}`} key={`${expert.name}-${expert.email}`}><span className="directory-avatar">{expert.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span className="directory-page-card-body"><strong>{expert.name}</strong><small>{expert.skills.join(" · ") || "Registered KALO expert"}</small><span>{expert.offeredServices.length} services · {expert.teachingServices.length} teaching offers</span></span><b className="directory-page-arrow">→</b></a>)}</div></section></main>;
}
