"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type ExpertProfile = {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  services: string[];
};

type AdminMessage = { text: string; date: string };

const emptyProfile: ExpertProfile = { name: "KALO Expert", email: "", phone: "", skills: [], services: [] };

export default function ExpertDashboardPage() {
  const [profile, setProfile] = useState<ExpertProfile>(emptyProfile);
  const [skills, setSkills] = useState("");
  const [services, setServices] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [notice, setNotice] = useState("");
  const [activeSection, setActiveSection] = useState("Overview");

  useEffect(() => {
    const saved = sessionStorage.getItem("kalo-expert-profile");
    if (saved) {
      const nextProfile = JSON.parse(saved) as ExpertProfile;
      setProfile(nextProfile);
      setSkills(nextProfile.skills.join(", "));
      setServices(nextProfile.services.join(", "));
    }
    const savedMessages = sessionStorage.getItem("kalo-expert-messages");
    if (savedMessages) setMessages(JSON.parse(savedMessages) as AdminMessage[]);
  }, []);

  const profileReady = profile.skills.length > 0 && profile.services.length > 0;
  const clientCount = 0;
  const profileCompletion = profileReady ? 100 : profile.skills.length || profile.services.length ? 50 : 20;
  const initials = useMemo(() => profile.name.split(" ").map((word) => word[0]).slice(0, 2).join("").toUpperCase(), [profile.name]);

  const saveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextSkills = skills.split(",").map((item) => item.trim()).filter(Boolean);
    const nextServices = services.split(",").map((item) => item.trim()).filter(Boolean);
    if (!nextSkills.length || !nextServices.length) {
      setNotice("Add at least one skill and one service before activating your expert profile.");
      return;
    }
    const nextProfile = { ...profile, skills: nextSkills, services: nextServices };
    setProfile(nextProfile);
    sessionStorage.setItem("kalo-expert-profile", JSON.stringify(nextProfile));
    setNotice("Your expert profile is active. KALO can now match you with suitable clients.");
  };

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!message.trim()) return;
    const nextMessages = [{ text: message.trim(), date: new Date().toLocaleString("en-TZ", { dateStyle: "medium", timeStyle: "short" }) }, ...messages];
    setMessages(nextMessages);
    sessionStorage.setItem("kalo-expert-messages", JSON.stringify(nextMessages));
    setMessage("");
    setNotice("Your message has been sent to KALO admin.");
  };

  const signOut = () => {
    sessionStorage.removeItem("kalo-expert-profile");
    window.location.href = "/expert-login";
  };

  return (
    <main className="expert-dashboard-shell">
      <aside className="expert-dashboard-sidebar">
        <a className="expert-dashboard-brand" href="/" aria-label="KALO ONLINE EXPERTS home"><span className="brand-mark">K</span><span>KALO <b>EXPERTS</b></span></a>
        <div className="expert-sidebar-label">EXPERT WORKSPACE</div>
        <nav className="expert-dashboard-nav" aria-label="Expert dashboard navigation">
          {["Overview", "My profile", "Clients attended", "Message KALO admin"].map((item) => <button key={item} className={activeSection === item ? "active" : ""} type="button" onClick={() => setActiveSection(item)}>{item === "Overview" ? "▦" : item === "My profile" ? "◇" : item === "Clients attended" ? "♙" : "✉"}<span>{item}</span></button>)}
        </nav>
        <div className="expert-sidebar-foot"><div className="expert-avatar">{initials || "KE"}</div><div><strong>{profile.name}</strong><span>Expert account</span></div></div>
      </aside>

      <section className="expert-dashboard-main">
        <header className="expert-dashboard-topbar"><div><span className="expert-breadcrumb">Expert workspace /</span> <strong>{activeSection}</strong></div><div className="expert-top-actions"><span className={`expert-status ${profileReady ? "ready" : "pending"}`}>{profileReady ? "Profile active" : "Setup required"}</span><button type="button" onClick={signOut}>Sign out</button></div></header>
        <div className="expert-dashboard-content">
          <div className="expert-dashboard-heading"><div><span className="expert-kicker">WELCOME TO KALO ONLINE EXPERTS</span><h1>Hello, {profile.name.split(" ")[0] || "Expert"}</h1><p>Build your expert profile, manage client work, and stay connected with KALO admin.</p></div><div className="expert-profile-chip"><div className="expert-avatar">{initials || "KE"}</div><span><strong>{profile.name}</strong><small>{profile.phone || "Phone not added"}</small></span></div></div>

          {!profileReady && <section className="expert-required-banner"><span className="required-icon">!</span><div><strong>Complete your expert profile to receive clients</strong><p>Add the skills and services you offer. KALO will use this information to match you with relevant customer requests.</p></div><button type="button" onClick={() => setActiveSection("My profile")}>Complete profile →</button></section>}
          {notice && <div className="expert-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss notification">×</button></div>}

          {activeSection === "Overview" && <>
            <div className="expert-stat-grid"><article><span className="expert-stat-icon">♙</span><small>Clients attended</small><strong>{clientCount}</strong><span>Complete your profile to get matched</span></article><article><span className="expert-stat-icon">◇</span><small>Skills listed</small><strong>{profile.skills.length}</strong><span>{profile.skills.length ? "Visible to KALO matching" : "Add your skills below"}</span></article><article><span className="expert-stat-icon">↗</span><small>Services offered</small><strong>{profile.services.length}</strong><span>{profile.services.length ? "Ready for requests" : "Add your services below"}</span></article><article><span className="expert-stat-icon">◷</span><small>Profile completion</small><strong>{profileCompletion}%</strong><span>{profileReady ? "You are ready to work" : "Setup still required"}</span></article></div>
            <div className="expert-dashboard-grid"><section className="expert-panel"><div className="expert-panel-heading"><div><span className="expert-kicker">YOUR NEXT STEP</span><h2>Tell KALO what you do</h2></div><span className="expert-panel-number">01</span></div><p className="expert-muted">Your skills and services help us connect you with the right clients. You can update them whenever your offering changes.</p><button className="expert-yellow-btn" type="button" onClick={() => setActiveSection("My profile")}>Complete my profile ↗</button></section><section className="expert-panel expert-message-preview"><div className="expert-panel-heading"><div><span className="expert-kicker">KALO SUPPORT</span><h2>Message admin</h2></div><span className="expert-panel-number">{messages.length}</span></div><p className="expert-muted">Ask about client assignments, payments, service standards, or account support.</p><button className="expert-outline-btn" type="button" onClick={() => setActiveSection("Message KALO admin")}>Open messages →</button></section></div>
          </>}

          {activeSection === "My profile" && <section className="expert-panel expert-profile-panel"><div className="expert-panel-heading"><div><span className="expert-kicker">PROFILE SETUP</span><h2>Skills and services you offer</h2><p className="expert-muted">Required before you can receive client assignments.</p></div><span className={`expert-panel-pill ${profileReady ? "ready" : "pending"}`}>{profileReady ? "Active" : "Required"}</span></div><form className="expert-profile-form" onSubmit={saveProfile}><label>Skills <span>Separate each skill with a comma</span><input value={skills} onChange={(event) => setSkills(event.target.value)} placeholder="e.g. CV writing, graphic design, translation" required /></label><label>Services you offer <span>These services will appear in client matching</span><textarea value={services} onChange={(event) => setServices(event.target.value)} placeholder="e.g. ATS CV writing, logo design, business profile" rows={5} required /></label><button className="expert-yellow-btn" type="submit">Save expert profile ↗</button></form></section>}

          {activeSection === "Clients attended" && <section className="expert-panel"><div className="expert-panel-heading"><div><span className="expert-kicker">CLIENT HISTORY</span><h2>Clients attended</h2><p className="expert-muted">Your completed and active client assignments will appear here.</p></div><span className="expert-panel-pill">{clientCount} clients</span></div><div className="expert-empty-state"><span className="empty-client-icon">♙</span><strong>No clients attended yet</strong><p>Complete your skills and services profile so KALO can match you with suitable customer requests.</p><button className="expert-yellow-btn" type="button" onClick={() => setActiveSection("My profile")}>Set up my profile →</button></div></section>}

          {activeSection === "Message KALO admin" && <section className="expert-dashboard-grid expert-message-grid"><section className="expert-panel"><div className="expert-panel-heading"><div><span className="expert-kicker">DIRECT SUPPORT</span><h2>Message KALO admin</h2><p className="expert-muted">We will use your account contact details to follow up.</p></div></div><form className="expert-message-form" onSubmit={sendMessage}><textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write your message to KALO admin..." rows={6} required /><button className="expert-yellow-btn" type="submit">Send message ↗</button></form></section><section className="expert-panel"><div className="expert-panel-heading"><div><span className="expert-kicker">MESSAGE HISTORY</span><h2>Previous messages</h2></div></div>{messages.length ? <div className="expert-message-list">{messages.map((item, index) => <article key={`${item.date}-${index}`}><span>{item.date}</span><p>{item.text}</p></article>)}</div> : <div className="expert-small-empty">No messages yet. KALO admin is here to help.</div>}</section></section>}
        </div>
      </section>
    </main>
  );
}
