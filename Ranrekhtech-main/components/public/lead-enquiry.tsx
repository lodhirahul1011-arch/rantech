"use client";

import { FormEvent, useEffect, useState } from "react";
import emailjs from "@emailjs/browser";

const services = ["Business Website", "E-commerce Website", "Custom Software", "Mobile Application", "SEO and Digital Marketing", "Enterprise Solutions"];

export function LeadEnquiry({ compact = false }: { compact?: boolean }) {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const service = new URLSearchParams(window.location.search).get("service");
    if (!service) return;
    const select = document.querySelector<HTMLSelectElement>(compact ? "[data-lead-enquiry] select[name='service']" : "#quick-enquiry select[name='service']");
    if (select) select.value = services.includes(service) ? service : "";
  }, [compact]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true); setError(""); setSuccess("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      company: String(data.get("company") || "").trim(),
      service: String(data.get("service") || "").trim(),
      budget: String(data.get("budget") || "").trim(),
      timeline: String(data.get("timeline") || "").trim(),
      message: String(data.get("message") || "").trim(),
      website: String(data.get("website") || "").trim(),
      source: "quick-enquiry",
    };
    if (payload.website) { setSubmitting(false); return; }
    try {
      const response = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to submit your enquiry.");
      const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
      const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
      const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
      if (serviceId && templateId && publicKey) {
        try {
          await emailjs.send(serviceId, templateId, { ...payload, message: `${payload.message}\n\nService: ${payload.service}\nBudget: ${payload.budget}\nTimeline: ${payload.timeline}\nCompany: ${payload.company}` }, publicKey);
        } catch {
          setError("Your enquiry was saved, but email notification is temporarily unavailable.");
          setSubmitting(false);
          return;
        }
      }
      form.reset();
      setSuccess("Thank you. Your enquiry has been submitted successfully.");
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Unable to submit your enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return <form className="lead-enquiry-form" onSubmit={submit} data-lead-enquiry={compact ? "true" : undefined} noValidate>
    <div className="lead-form-grid">
      <label>Full name *<input name="name" required minLength={2} maxLength={200} autoComplete="name" /></label>
      <label>Email *<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <label>Phone number *<input name="phone" required minLength={7} maxLength={50} autoComplete="tel" /></label>
      <label>Company name<input name="company" maxLength={200} autoComplete="organization" /></label>
      <label>Required service *<select name="service" required defaultValue=""><option value="" disabled>Select a service</option>{services.map(service => <option key={service}>{service}</option>)}</select></label>
      <label>Project budget<select name="budget" defaultValue="Request a Quote"><option>Request a Quote</option><option>Under ₹50,000</option><option>₹50,000–₹1,00,000</option><option>₹1,00,000–₹3,00,000</option><option>Above ₹3,00,000</option></select></label>
      <label>Expected timeline<select name="timeline" defaultValue="Not sure"><option>Not sure</option><option>2–4 weeks</option><option>1–3 months</option><option>3–6 months</option><option>6+ months</option></select></label>
    </div>
    <label>Project description *<textarea name="message" required minLength={20} maxLength={10000} rows={5} /></label>
    <div className="lead-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    {error && <p className="lead-form-status error" role="alert">{error}</p>}
    {success && <p className="lead-form-status success" role="status">{success}</p>}
    <button className="premium-button" type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Get a Free Quote"}<span aria-hidden="true">→</span></button>
  </form>;
}
