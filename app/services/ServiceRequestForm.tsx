"use client";

import { type FormEvent, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { getWhatsAppAppUrl } from "../../lib/whatsapp";
import { formatTzs } from "../experts/data";

export type ServiceRequestOffer = {
  expertUserId: string;
  expertName: string;
  name: string;
  price: number;
  within?: string;
  type: "Service" | "Teaching";
  questions: string[];
};

export default function ServiceRequestForm({ offer, onClose }: { offer: ServiceRequestOffer; onClose: () => void }) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const questions = offer.questions.length ? offer.questions : ["Please describe what you need for this service."];

  const submitRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;

    const form = new FormData(event.currentTarget);
    const customerName = String(form.get("customerName") || "").trim();
    const customerPhone = String(form.get("customerPhone") || "").trim();
    const customerEmail = String(form.get("customerEmail") || "").trim();
    const answers = questions.map((_, index) => String(form.get(`answer_${index}`) || "").trim());

    if (!customerName || !customerPhone || answers.some((answer) => !answer)) {
      setError("Jaza jina, namba ya WhatsApp na majibu yote yanayohitajika.");
      return;
    }

    // Open a window synchronously while the browser still has the user's click gesture.
    // It is redirected to a whatsapp:// deep link after the protected phone lookup completes.
    const whatsappWindow = window.open("about:blank", "_blank");
    if (!whatsappWindow) {
      setError("Ruhusu dirisha jipya kufunguka ili kuendelea na WhatsApp.");
      return;
    }
    whatsappWindow.opener = null;
    setSending(true);
    setError("");

    try {
      const supabase = createClient();
      const { data, error: contactError } = await supabase.rpc("get_service_request_contact", {
        p_expert_user_id: offer.expertUserId,
        p_offer_name: offer.name,
        p_offer_type: offer.type === "Teaching" ? "teaching" : "service",
      });
      if (contactError) throw contactError;
      const contact = Array.isArray(data) ? data[0] as { expert_name?: unknown; expert_phone?: unknown; request_questions?: unknown } | undefined : undefined;
      if (!contact || typeof contact.expert_phone !== "string" || !contact.expert_phone.trim()) {
        throw new Error("Mtaalamu hajaweka namba ya WhatsApp inayoweza kupokea maombi bado.");
      }

      const currentQuestions = Array.isArray(contact.request_questions)
        ? contact.request_questions.filter((question): question is string => typeof question === "string").map((question) => question.trim()).filter(Boolean)
        : [];
      if (JSON.stringify(currentQuestions) !== JSON.stringify(offer.questions)) {
        throw new Error("Mtaalamu amebadilisha maswali ya fomu hii. Funga fomu, pakia ukurasa upya, kisha ujaribu tena.");
      }

      const expertName = typeof contact.expert_name === "string" && contact.expert_name.trim() ? contact.expert_name : offer.expertName;
      const lines = [
        "OMBI LA HUDUMA — KALO ONLINE EXPERTS",
        `Huduma: ${offer.name}`,
        `Mtaalamu: ${expertName}`,
        `Aina: ${offer.type === "Teaching" ? "Mafunzo" : "Huduma"}`,
        `Bei iliyoorodheshwa: ${formatTzs(offer.price)}`,
        `Muda: ${offer.within || "Haujawekwa"}`,
        "",
        "TAARIFA ZA MTEJA",
        `Jina: ${customerName}`,
        `Namba ya WhatsApp: ${customerPhone}`,
        ...(customerEmail ? [`Barua pepe: ${customerEmail}`] : []),
        "",
        "MAJIBU YA FOMU",
        ...questions.flatMap((question, index) => [`${index + 1}. ${question}`, `Jibu: ${answers[index]}`]),
      ];
      const whatsappUrl = getWhatsAppAppUrl(contact.expert_phone, lines.join("\n"));
      if (!whatsappUrl) throw new Error("Namba ya WhatsApp ya mtaalamu haijaandikwa kwa muundo sahihi.");

      whatsappWindow.location.href = whatsappUrl;
      onClose();
    } catch (cause) {
      whatsappWindow.close();
      setError(cause instanceof Error ? cause.message : "Imeshindikana kuandaa WhatsApp. Tafadhali jaribu tena.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="service-request-backdrop">
      <section className="service-request-dialog" role="dialog" aria-modal="true" aria-labelledby="service-request-title">
        <button className="service-request-close" type="button" onClick={onClose} disabled={sending} aria-label="Funga fomu">×</button>
        <span className="directory-kicker">OMBI LA HUDUMA KUPITIA WHATSAPP</span>
        <h2 id="service-request-title">Fomu ya {offer.name}</h2>
        <p className="service-request-summary">Mtaalamu: {offer.expertName} · {formatTzs(offer.price)}</p>
        <form onSubmit={submitRequest}>
          <label>Jina lako kamili<input name="customerName" autoComplete="name" required /></label>
          <label>Namba yako ya WhatsApp<input name="customerPhone" type="tel" autoComplete="tel" placeholder="Mfano: +255 7XX XXX XXX" required /></label>
          <label>Barua pepe (hiari)<input name="customerEmail" type="email" autoComplete="email" /></label>
          {questions.map((question, index) => (
            <label key={`${question}-${index}`}>{question}<textarea name={`answer_${index}`} rows={3} maxLength={1500} required /></label>
          ))}
          {error && <p className="service-request-error" role="alert">{error}</p>}
          <p className="service-request-note">WhatsApp itafunguka moja kwa moja ikiwa app imesakinishwa kwenye kifaa chako. Ukiiona app, bonyeza “Send” ili kutuma ujumbe; kama haifunguki, hakikisha WhatsApp imesakinishwa na umeingia.</p>
          <button className="service-request-submit" type="submit" disabled={sending}>{sending ? "Inaandaa WhatsApp…" : "Tuma kupitia WhatsApp"}</button>
        </form>
      </section>
    </div>
  );
}
