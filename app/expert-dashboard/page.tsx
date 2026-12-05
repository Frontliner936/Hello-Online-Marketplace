"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "../../lib/supabase/client";

type CatalogItem = { name: string; price: number; within?: string; questions?: string[] };
type ExpertProfile = {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  services: string[];
  offeredServices: CatalogItem[];
  teachingServices: CatalogItem[];
};
type AdminMessage = { id: string; message: string; created_at: string };

const emptyProfile: ExpertProfile = { name: "KALO Expert", email: "", phone: "", skills: [], services: [], offeredServices: [], teachingServices: [] };
const money = (amount: number) => new Intl.NumberFormat("en-TZ", { style: "currency", currency: "TZS", maximumFractionDigits: 0 }).format(amount);

const stringItems = (value: unknown): string[] => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean) : [];
const catalogItems = (value: unknown): CatalogItem[] => Array.isArray(value) ? value.flatMap((entry) => {
  if (!entry || typeof entry !== "object") return [];
  const item = entry as { name?: unknown; price?: unknown; within?: unknown; questions?: unknown };
  const name = typeof item.name === "string" ? item.name.trim() : "";
  const price = Number(item.price);
  const within = typeof item.within === "string" ? item.within.trim() : "";
  const questions = stringItems(item.questions);
  return name && Number.isFinite(price) && price > 0 ? [{ name, price, within, questions }] : [];
}) : [];

export default function ExpertDashboardPage() {
  const [profile, setProfile] = useState<ExpertProfile>(emptyProfile);
  const [personalName, setPersonalName] = useState(emptyProfile.name);
  const [personalPhone, setPersonalPhone] = useState("");
  const [skills, setSkills] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [servicePrice, setServicePrice] = useState("");
  const [serviceWithin, setServiceWithin] = useState("");
  const [serviceQuestions, setServiceQuestions] = useState("");
  const [teachingName, setTeachingName] = useState("");
  const [teachingPrice, setTeachingPrice] = useState("");
  const [teachingWithin, setTeachingWithin] = useState("");
  const [teachingQuestions, setTeachingQuestions] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [notice, setNotice] = useState("");
  const [activeSection, setActiveSection] = useState("My services");
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    let active = true;
    const loadAuthenticatedProfile = async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (active && user) {
          const metadata = user.user_metadata ?? {};
          const saved = sessionStorage.getItem("kalo-expert-profile");
          const savedProfile = saved ? JSON.parse(saved) as Partial<ExpertProfile> : {};
          const { data: remoteProfile, error: profileError } = await supabase.from("expert_profiles").select("full_name,phone,skills,offered_services,teaching_services").eq("user_id", user.id).maybeSingle();
          if (profileError) throw profileError;
          const remoteSkills = stringItems(remoteProfile?.skills);
          const remoteServices = catalogItems(remoteProfile?.offered_services);
          const remoteTeaching = catalogItems(remoteProfile?.teaching_services);
          const remoteHasOffers = remoteSkills.length + remoteServices.length + remoteTeaching.length > 0;
          const legacyHasOffers = (savedProfile.skills?.length || 0) + (savedProfile.offeredServices?.length || 0) + (savedProfile.teachingServices?.length || 0) > 0;
          const importLegacy = !remoteHasOffers && legacyHasOffers;
          const next = {
            ...emptyProfile,
            ...(importLegacy ? savedProfile : {}),
            name: String(remoteProfile?.full_name || metadata.full_name || savedProfile.name || user.email?.split("@")[0] || "KALO Expert"),
            email: user.email || "",
            phone: String(remoteProfile?.phone || metadata.phone || savedProfile.phone || ""),
            skills: remoteHasOffers ? remoteSkills : stringItems(savedProfile.skills),
            offeredServices: remoteHasOffers ? remoteServices : catalogItems(savedProfile.offeredServices),
            teachingServices: remoteHasOffers ? remoteTeaching : catalogItems(savedProfile.teachingServices),
          } as ExpertProfile;
          setProfile(next);
          setPersonalName(next.name);
          setPersonalPhone(next.phone);
          setSkills(next.skills.join(", "));
          sessionStorage.setItem("kalo-expert-profile", JSON.stringify(next));
          if (importLegacy) {
            const { error: syncError } = await supabase.from("expert_profiles").upsert({ user_id: user.id, full_name: next.name, phone: next.phone, skills: next.skills, offered_services: next.offeredServices, teaching_services: next.teachingServices, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
            if (syncError && active) setNotice("Your older profile is still saved on this device, but could not yet sync to the shared directory.");
          }
          const { data: feedbackRows, error: feedbackError } = await supabase.from("expert_feedback").select("id,message,created_at").eq("expert_id", user.id).order("created_at", { ascending: false });
          if (!feedbackError && active && Array.isArray(feedbackRows)) setMessages(feedbackRows as AdminMessage[]);
        }
      } catch {
        if (active) setNotice("We couldn't load your account details. Please refresh the page.");
      }
    };
    void loadAuthenticatedProfile();
    const saved = sessionStorage.getItem("kalo-expert-profile");
    if (saved) {
      const next = { ...emptyProfile, ...JSON.parse(saved) } as ExpertProfile;
      setProfile(next);
      setPersonalName(next.name);
      setPersonalPhone(next.phone);
      setSkills(next.skills.join(", "));
    }
    return () => { active = false; };
  }, []);

  const profileReady = profile.skills.length > 0 && profile.offeredServices.length > 0;
  const initials = useMemo(() => profile.name.split(" ").map((word) => word[0]).slice(0, 2).join("").toUpperCase(), [profile.name]);
  const totalOffers = profile.offeredServices.length + profile.teachingServices.length;

  const persistProfile = async (next: ExpertProfile): Promise<boolean> => {
    setProfile(next);
    sessionStorage.setItem("kalo-expert-profile", JSON.stringify(next));
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) throw new Error("Expert sign-in is required.");
      const { error: syncError } = await supabase.from("expert_profiles").upsert({ user_id: user.id, full_name: next.name, phone: next.phone, skills: next.skills, offered_services: next.offeredServices, teaching_services: next.teachingServices, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (syncError) throw syncError;
      return true;
    } catch (cause) {
      const reason = cause && typeof cause === "object" && "message" in cause && typeof cause.message === "string"
        ? cause.message
        : "Unknown database or connection error";
      console.error("Expert profile sync failed:", cause);
      setNotice(`NOT PUBLISHED: your changes are only saved in this browser. Supabase says: ${reason}. Keep this page open and share this message with KALO admin.`);
      return false;
    }
  };

  const saveSkills = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextSkills = skills.split(",").map((item) => item.trim()).filter(Boolean);
    if (!nextSkills.length) { setNotice("Add at least one skill to activate your expert profile."); return; }
    setNotice("Saving skills to the shared directory…");
    if (await persistProfile({ ...profile, skills: nextSkills })) setNotice("Skills saved to the shared directory. Now add your priced services so clients can find you.");
  };

  const savePersonalDetails = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = personalName.trim();
    const phone = personalPhone.trim();
    if (!name) { setNotice("Enter your full name before saving."); return; }
    setNotice("Saving personal details to the shared directory…");
    if (await persistProfile({ ...profile, name, phone })) setNotice("Your personal details have been saved to the shared directory.");
  };

  const addCatalogItem = async (kind: "service" | "teaching") => {
    const name = kind === "service" ? serviceName.trim() : teachingName.trim();
    const price = Number(kind === "service" ? servicePrice : teachingPrice);
    const within = (kind === "service" ? serviceWithin : teachingWithin).trim();
    const questions = (kind === "service" ? serviceQuestions : teachingQuestions).split(/\r?\n/).map((question) => question.trim()).filter(Boolean);
    if (!name || !price || price < 1) { setNotice("Enter a name and a valid price in TZS."); return; }
    if (!within) { setNotice("Add the Within timeframe for completing this offer."); return; }
    if (questions.length > 20) { setNotice("Add no more than 20 request-form questions per offer."); return; }
    const key = kind === "service" ? "offeredServices" : "teachingServices";
    const next = { ...profile, [key]: [...profile[key], { name, price, within, questions }] } as ExpertProfile;
    setNotice("Saving offer to the shared directory…");
    const saved = await persistProfile(next);
    if (!saved) return;
    if (kind === "service") { setServiceName(""); setServicePrice(""); setServiceWithin(""); setServiceQuestions(""); } else { setTeachingName(""); setTeachingPrice(""); setTeachingWithin(""); setTeachingQuestions(""); }
    setNotice(`${kind === "service" ? "Service" : "Teaching service"} saved at ${money(price)} and completed ${within}. It should now be visible publicly.`);
  };

  const removeCatalogItem = async (kind: "service" | "teaching", index: number) => {
    const key = kind === "service" ? "offeredServices" : "teachingServices";
    const next = { ...profile, [key]: profile[key].filter((_, itemIndex) => itemIndex !== index) } as ExpertProfile;
    setNotice("Saving changes to the shared directory…");
    if (await persistProfile(next)) setNotice("Changes saved to the shared directory.");
  };

  const updateCatalogWithin = async (kind: "service" | "teaching", index: number, within: string): Promise<boolean> => {
    const key = kind === "service" ? "offeredServices" : "teachingServices";
    const updatedItems = profile[key].map((item, itemIndex) => itemIndex === index ? { ...item, within: within.trim() } : item);
    setNotice("Saving completion timeframe…");
    if (!await persistProfile({ ...profile, [key]: updatedItems })) return false;
    setNotice("Completion timeframe saved to the shared directory.");
    return true;
  };

  const updateCatalogQuestions = async (kind: "service" | "teaching", index: number, questionText: string): Promise<boolean> => {
    const questions = questionText.split(/\r?\n/).map((question) => question.trim()).filter(Boolean);
    if (questions.length > 20) { setNotice("Add no more than 20 request-form questions per offer."); return false; }
    const key = kind === "service" ? "offeredServices" : "teachingServices";
    const updatedItems = profile[key].map((item, itemIndex) => itemIndex === index ? { ...item, questions } : item);
    setNotice("Saving customer request questions…");
    if (!await persistProfile({ ...profile, [key]: updatedItems })) return false;
    setNotice(questions.length ? "Customer request questions saved." : "Customer request questions cleared.");
    return true;
  };

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = message.trim();
    if (!text || sendingMessage) return;
    setSendingMessage(true);
    setNotice("Sending your message to KALO admin…");
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) throw new Error("Please sign in to send expert feedback.");
      const { data, error: insertError } = await supabase.from("expert_feedback").insert({ expert_id: user.id, message: text }).select("id,message,created_at").single();
      if (insertError) throw insertError;
      setMessages((current) => [data as AdminMessage, ...current]);
      setMessage("");
      setNotice("Your message has been sent to KALO admin.");
    } catch (cause) {
      const reason = cause && typeof cause === "object" && "message" in cause && typeof cause.message === "string" ? cause.message : "Unknown database or connection error";
      setNotice(`NOT SENT: Supabase says: ${reason}. Your message is still in the box; please try again.`);
    } finally {
      setSendingMessage(false);
    }
  };

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    sessionStorage.removeItem("kalo-expert-profile");
    sessionStorage.removeItem("kalo-expert-messages");
    window.location.href = "/expert-login";
  };

  const deleteExpertAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (deleteConfirmation.trim() !== "DELETE" || deletingAccount) return;
    setDeletingAccount(true);
    setNotice("");
    try {
      const response = await fetch("/api/expert/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "DELETE" }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) {
        setNotice(result.error || "We could not delete your account. Please try again or contact KALO admin.");
        return;
      }
      try { await createClient().auth.signOut(); } catch { /* The account has already been deleted. */ }
      sessionStorage.removeItem("kalo-expert-profile");
      sessionStorage.removeItem("kalo-expert-messages");
      window.location.assign("/");
    } catch {
      setNotice("We could not reach the account service. Your account has not been deleted; please try again.");
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <main className="expert-dashboard-shell">
      <aside className="expert-dashboard-sidebar">
        <a className="expert-dashboard-brand" href="/" aria-label="KALO ONLINE EXPERTS home"><span className="brand-mark">K</span><span>KALO <b>EXPERTS</b></span></a>
        <div className="expert-sidebar-label">EXPERT WORKSPACE</div>
        <nav className="expert-dashboard-nav" aria-label="Expert dashboard navigation">
          {["My services", "Edit personal details", "Add skills", "Overview", "Message KALO admin"].map((item) => <button key={item} className={activeSection === item ? "active" : ""} type="button" onClick={() => setActiveSection(item)}>{item === "My services" ? "₮" : item === "Edit personal details" ? "◇" : item === "Add skills" ? "✦" : item === "Overview" ? "▦" : "✉"}<span>{item}</span></button>)}
        </nav>
        <div className="expert-sidebar-foot"><div className="expert-avatar">{initials || "KE"}</div><div><strong>{profile.name}</strong><span>Expert account</span></div></div>
      </aside>

      <section className="expert-dashboard-main">
        <header className="expert-dashboard-topbar"><div><span className="expert-breadcrumb">Expert workspace /</span> <strong>{activeSection}</strong></div><div className="expert-top-actions"><span className={`expert-status ${profileReady ? "ready" : "pending"}`}>{profileReady ? "Profile active" : "Setup required"}</span><button type="button" onClick={signOut}>Sign out</button></div></header>
        <div className="expert-dashboard-content">
          <div className="expert-dashboard-heading"><div><span className="expert-kicker">WELCOME TO KALO ONLINE EXPERTS</span><h1>Hello, {profile.name.split(" ")[0] || "Expert"}</h1><p>Publish your expertise, prices, and teaching offers for clients to discover.</p></div><div className="expert-profile-chip"><div className="expert-avatar">{initials || "KE"}</div><span><strong>{profile.name}</strong><small>{profile.phone || "Phone not added"}</small></span></div></div>
          {!profileReady && <section className="expert-required-banner"><span className="required-icon">!</span><div><strong>Complete your profile to help clients choose you</strong><p>Every registered expert appears in the shared directory. Add your skills and priced offers so visitors can see exactly what you provide.</p></div><button type="button" onClick={() => setActiveSection(profile.skills.length ? "My services" : "Add skills") }>Complete profile →</button></section>}
          {notice && <div className="expert-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss notification">×</button></div>}

          {activeSection === "Overview" && <>
            <div className="expert-stat-grid"><article><span className="expert-stat-icon">₮</span><small>Services offered</small><strong>{profile.offeredServices.length}</strong><span>Published service offers</span></article><article><span className="expert-stat-icon">▤</span><small>Teaching offers</small><strong>{profile.teachingServices.length}</strong><span>Published teaching services</span></article><article><span className="expert-stat-icon">◇</span><small>Skills listed</small><strong>{profile.skills.length}</strong><span>Used for client matching</span></article><article><span className="expert-stat-icon">◷</span><small>Profile status</small><strong>{profileReady ? "Live" : "Setup"}</strong><span>{profileReady ? "Visible to customers" : "Action required"}</span></article></div>
            <div className="expert-dashboard-grid"><section className="expert-panel"><div className="expert-panel-heading"><div><span className="expert-kicker">PUBLIC LISTING</span><h2>Manage your offers</h2></div><span className="expert-panel-number">{totalOffers}</span></div><p className="expert-muted">Add a service with its specific price, or add a teaching service with a separate price. Customers will see both on your public expert profile.</p><button className="expert-yellow-btn" type="button" onClick={() => setActiveSection("My services")}>Add priced offers ↗</button></section><section className="expert-panel expert-message-preview"><div className="expert-panel-heading"><div><span className="expert-kicker">CUSTOMER DIRECTORY</span><h2>TAZAMA WATOA HUDUMA</h2></div></div><p className="expert-muted">Your name, skills, services, and prices appear in the experts directory once your profile is ready.</p><a className="expert-outline-btn" href="/#experts">View public directory →</a></section></div>
          </>}

          {activeSection === "Edit personal details" && <><section className="expert-panel expert-profile-panel"><div className="expert-panel-heading"><div><span className="expert-kicker">ACCOUNT PROFILE</span><h2>Edit personal details</h2><p className="expert-muted">Keep your name and public contact number current for customers.</p></div></div><form className="expert-profile-form" onSubmit={savePersonalDetails}><label>Full name<input value={personalName} onChange={(event) => setPersonalName(event.target.value)} placeholder="Your full name" required /></label><label>Phone number <span>This number is shown publicly to customers.</span><input type="tel" value={personalPhone} onChange={(event) => setPersonalPhone(event.target.value)} placeholder="e.g. +255 7XX XXX XXX" /></label><label>Email address <span>Used to sign in; changing it requires account verification.</span><input type="email" value={profile.email} readOnly /></label><button className="expert-yellow-btn" type="submit">Save personal details ↗</button></form></section><section className="expert-danger-zone" aria-labelledby="delete-account-heading"><span className="expert-kicker">DANGER ZONE</span><h2 id="delete-account-heading">Delete expert account</h2><p>This permanently removes your expert sign-in, public profile, services, teaching offers, and expert messages. This cannot be undone.</p><button className="expert-delete-button" type="button" onClick={() => { setDeleteConfirmation(""); setShowDeleteAccount(true); }}>Delete my account</button></section></>}

          {activeSection === "Add skills" && <section className="expert-panel expert-profile-panel"><div className="expert-panel-heading"><div><span className="expert-kicker">SKILLS PROFILE</span><h2>Add skills</h2><p className="expert-muted">Separate skills with commas. These help KALO match you with the right clients.</p></div><span className={`expert-panel-pill ${profile.skills.length ? "ready" : "pending"}`}>{profile.skills.length ? `${profile.skills.length} listed` : "Required"}</span></div><form className="expert-profile-form" onSubmit={saveSkills}><label>Skills you have <span>Examples: CV writing, photography, bookkeeping, web design</span><input value={skills} onChange={(event) => setSkills(event.target.value)} placeholder="e.g. CV writing, graphic design, translation" required /></label><button className="expert-yellow-btn" type="submit">Save skills ↗</button></form></section>}

          {activeSection === "My services" && <section className="expert-services-workspace">
            <div className="expert-catalog-grid"><CatalogPanel title="Add service and specific price" kicker="SERVICE OFFER" name={serviceName} price={servicePrice} within={serviceWithin} questions={serviceQuestions} setName={setServiceName} setPrice={setServicePrice} setWithin={setServiceWithin} setQuestions={setServiceQuestions} onAdd={() => addCatalogItem("service")} placeholder="e.g. Logo design" /></div>
            <div className="expert-panel expert-catalog-list"><div className="expert-panel-heading"><div><span className="expert-kicker">YOUR SERVICE CATALOGUE</span><h2>Services offered</h2><p className="expert-muted">Customers will see the price, completion time, and request questions on your listing.</p></div><span className="expert-panel-pill">{profile.offeredServices.length} services</span></div>{profile.offeredServices.length ? <div className="expert-offer-list">{profile.offeredServices.map((item, index) => <OfferRow key={`${item.name}-${index}`} item={item} onRemove={() => removeCatalogItem("service", index)} onUpdateWithin={(within) => updateCatalogWithin("service", index, within)} onUpdateQuestions={(questions) => updateCatalogQuestions("service", index, questions)} />)}</div> : <div className="expert-small-empty">No priced services added yet.</div>}</div>
            <div className="expert-catalog-grid"><CatalogPanel title="Add Teaching Service and specific price" kicker="TEACHING OFFER" name={teachingName} price={teachingPrice} within={teachingWithin} questions={teachingQuestions} setName={setTeachingName} setPrice={setTeachingPrice} setWithin={setTeachingWithin} setQuestions={setTeachingQuestions} onAdd={() => addCatalogItem("teaching")} placeholder="e.g. Learn Canva design" /></div>
            <div className="expert-panel expert-catalog-list"><div className="expert-panel-heading"><div><span className="expert-kicker">YOUR TEACHING CATALOGUE</span><h2>Teaching services offered</h2><p className="expert-muted">Add the price, completion time, and request questions for each teaching offer.</p></div><span className="expert-panel-pill">{profile.teachingServices.length} teaching</span></div>{profile.teachingServices.length ? <div className="expert-offer-list">{profile.teachingServices.map((item, index) => <OfferRow key={`${item.name}-${index}`} item={item} onRemove={() => removeCatalogItem("teaching", index)} onUpdateWithin={(within) => updateCatalogWithin("teaching", index, within)} onUpdateQuestions={(questions) => updateCatalogQuestions("teaching", index, questions)} />)}</div> : <div className="expert-small-empty">No teaching services added yet.</div>}</div>
          </section>}

          {activeSection === "Message KALO admin" && <section className="expert-dashboard-grid expert-message-grid"><section className="expert-panel"><div className="expert-panel-heading"><div><span className="expert-kicker">DIRECT SUPPORT</span><h2>Message KALO admin</h2><p className="expert-muted">Ask about assignments, pricing, payments, or account support.</p></div></div><form className="expert-message-form" onSubmit={sendMessage}><textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write your message to KALO admin..." rows={6} required /><button className="expert-yellow-btn" type="submit" disabled={sendingMessage}>{sendingMessage ? "Sending…" : "Send message ↗"}</button></form></section><section className="expert-panel"><div className="expert-panel-heading"><div><span className="expert-kicker">MESSAGE HISTORY</span><h2>Previous messages</h2></div></div>{messages.length ? <div className="expert-message-list">{messages.map((item) => <article key={item.id}><span>{new Date(item.created_at).toLocaleString("en-TZ", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dar_es_Salaam" })}</span><p>{item.message}</p></article>)}</div> : <div className="expert-small-empty">No messages yet. KALO admin is here to help.</div>}</section></section>}
          {showDeleteAccount && <div className="account-delete-backdrop"><section className="account-delete-dialog" role="dialog" aria-modal="true" aria-labelledby="account-delete-title" aria-describedby="account-delete-description"><span className="expert-kicker">FINAL CONFIRMATION</span><h2 id="account-delete-title">Permanently delete your account?</h2><p id="account-delete-description">Your expert account, profile, and offers will be deleted. This action cannot be undone. Type <strong>DELETE</strong> below to confirm.</p><form onSubmit={deleteExpertAccount}><label htmlFor="delete-account-confirmation">Type DELETE to confirm</label><input id="delete-account-confirmation" value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} autoComplete="off" /><div className="account-delete-actions"><button className="expert-outline-btn" type="button" disabled={deletingAccount} onClick={() => setShowDeleteAccount(false)}>Cancel</button><button className="expert-delete-button" type="submit" disabled={deletingAccount || deleteConfirmation.trim() !== "DELETE"}>{deletingAccount ? "Deleting account…" : "Permanently delete"}</button></div></form></section></div>}
        </div>
      </section>
    </main>
  );
}

function CatalogPanel({ title, kicker, name, price, within, questions, setName, setPrice, setWithin, setQuestions, onAdd, placeholder }: { title: string; kicker: string; name: string; price: string; within: string; questions: string; setName: (value: string) => void; setPrice: (value: string) => void; setWithin: (value: string) => void; setQuestions: (value: string) => void; onAdd: () => void; placeholder: string }) {
  return (
    <section className="expert-panel expert-catalog-form">
      <div className="expert-panel-heading"><div><span className="expert-kicker">{kicker}</span><h2>{title}</h2><p className="expert-muted">Set the price, completion time, and questions customers should answer.</p></div><span className="expert-panel-number">₮</span></div>
      <label>Offer name<input value={name} onChange={(event) => setName(event.target.value)} placeholder={placeholder} /></label>
      <label>Specific price (TZS)<input type="number" min="1" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="35000" /></label>
      <label>Within (completion time)<input value={within} onChange={(event) => setWithin(event.target.value)} placeholder="e.g. 2 days, 1 week" /></label>
      <label>Customer request form questions <span>Write one question per line. Customers will answer each question.</span><textarea className="expert-question-textarea" value={questions} onChange={(event) => setQuestions(event.target.value)} placeholder={"For CV writing, for example:\nFull name\nEducation and work experience"} rows={5} maxLength={3000} /></label>
      <button className="expert-yellow-btn" type="button" onClick={onAdd}>Add to public listing ↗</button>
    </section>
  );
}

function OfferRow({ item, onRemove, onUpdateWithin, onUpdateQuestions }: { item: CatalogItem; onRemove: () => void; onUpdateWithin: (within: string) => Promise<boolean>; onUpdateQuestions: (questions: string) => Promise<boolean> }) {
  const [editing, setEditing] = useState(false);
  const [within, setWithin] = useState(item.within || "");
  const [editingQuestions, setEditingQuestions] = useState(false);
  const [questionText, setQuestionText] = useState((item.questions || []).join("\n"));
  const saveWithin = async () => {
    if (!within.trim()) return;
    if (await onUpdateWithin(within)) setEditing(false);
  };
  const saveQuestions = async () => {
    if (await onUpdateQuestions(questionText)) setEditingQuestions(false);
  };
  return <>
    <div className="expert-offer-row"><div className="expert-offer-row-main"><strong>{item.name}</strong><span>Within: {item.within || "Not set yet"} · {(item.questions || []).length} form questions</span>{editing && <div className="expert-offer-duration-edit"><input aria-label={`Within for ${item.name}`} value={within} onChange={(event) => setWithin(event.target.value)} placeholder="e.g. 2 days, 1 week" /><button type="button" onClick={saveWithin}>Save</button><button type="button" onClick={() => { setWithin(item.within || ""); setEditing(false); }}>Cancel</button></div>}</div><b>{money(item.price)}</b>{!editing && <button className="expert-offer-time-button" type="button" onClick={() => setEditing(true)}>{item.within ? "Edit Within" : "Add Within"}</button>}<button className="expert-offer-time-button" type="button" onClick={() => { setQuestionText((item.questions || []).join("\n")); setEditingQuestions((open) => !open); }}>{editingQuestions ? "Close questions" : item.questions?.length ? "Edit questions" : "Add form questions"}</button><button type="button" onClick={onRemove} aria-label={`Remove ${item.name}`}>×</button></div>
    {editingQuestions && <div className="expert-offer-question-editor"><label>Customer request form questions <span>Write one question per line, up to 20 questions.</span><textarea className="expert-question-textarea" value={questionText} onChange={(event) => setQuestionText(event.target.value)} rows={5} maxLength={3000} /></label><div className="expert-offer-question-actions"><button className="expert-yellow-btn" type="button" onClick={saveQuestions}>Save questions</button><button className="expert-offer-time-button" type="button" onClick={() => { setQuestionText((item.questions || []).join("\n")); setEditingQuestions(false); }}>Cancel</button></div></div>}
  </>;
}
