"use client";
import Link from "next/link";
import { type FormEvent, useState, useSyncExternalStore } from "react";
import { services } from "@/lib/public/packages";

export function Enquiry({ quick = false }: { quick?: boolean }) {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  // Allow service pages to preselect the enquiry type, e.g. /contact?service=Website
  const requestedService = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("service") ?? "",
    () => "",
  );
  const [serviceOverride, setServiceOverride] = useState<string | null>(null);
  const service =
    serviceOverride ??
    (services.includes(requestedService) ? requestedService : "");
  const setService = (value: string) => setServiceOverride(value);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const details = {
      company: String(form.get("company") || "").trim(),
      timeline: String(form.get("timeline") || "").trim(),
      service: String(form.get("service") || "").trim(),
      budget: String(form.get("budget") || "").trim(),
      preferredContact: String(form.get("preferredContact") || "").trim(),
    };
    const message = String(form.get("message") || "").trim();
    const templateParams = {
      name: String(form.get("name") || "").trim(),
      email: String(form.get("email") || "").trim(),
      phone: String(form.get("phone") || "").trim() || "Not provided",
      ...details,
      // Include the selections in the message body too, so they arrive even
      // if the EmailJS template does not reference the extra fields yet.
      message: [
        message,
        details.company,
        details.timeline,
        details.service && `Service needed: ${details.service}`,
        details.budget && `Budget range: ${details.budget}`,
        details.preferredContact &&
          `Preferred contact: ${details.preferredContact}`,
      ]
        .filter(Boolean)
        .join("\n\n"),
    };

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...details,
          name: templateParams.name,
          email: templateParams.email,
          phone: String(form.get("phone") || "").trim(),
          message,
          website: form.get("website"),
        }),
      });
      if (!response.ok) {
        setError(
          (await response.json()).error ||
            "Please check your details and try again.",
        );
        return;
      }
      formElement.reset();
      setService("");
      setMessage(
        "Thanks, we received your enquiry. Our team will review your project.",
      );
      const id = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
      const template = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
      const key = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
      if (id && template && key) {
        try {
          const { default: emailjs } = await import("@emailjs/browser");
          await emailjs.send(id, template, templateParams, key);
        } catch {
          setMessage(
            "Enquiry saved. Email notification failed. No need to submit again.",
          );
        }
      }
    } catch {
      setError(
        "Could not confirm receipt. Check your connection or contact us directly.",
      );
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <form id="enquiry" className="public-contact-form" onSubmit={submit}>
      <input hidden name="website" autoComplete="off" tabIndex={-1} />
      <div className="public-form-grid">
        <label>
          Full name
          <input
            name="name"
            required
            maxLength={200}
            autoComplete="name"
            placeholder="Your name"
          />
        </label>
        <label>
          Email address
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder="you@company.com"
          />
        </label>
      </div>
      {!quick && (
        <div className="public-form-grid">
          <label>
            Company name
            <input name="company" autoComplete="organization" maxLength={160} />
          </label>
          <label>
            Expected timeline
            <input
              name="timeline"
              placeholder="e.g. September launch"
              maxLength={100}
            />
          </label>
        </div>
      )}
      <label>
        Phone number <span>(optional)</span>
        <input
          name="phone"
          type="tel"
          pattern="[+0-9\(\). \-]{7,30}"
          maxLength={50}
          autoComplete="tel"
          placeholder="+91 00000 00000"
        />
      </label>
      {!quick && (
        <label>
          Preferred contact method
          <select name="preferredContact" defaultValue="">
            <option value="">No preference</option>
            <option>Phone call</option>
            <option>WhatsApp</option>
            <option>Email</option>
          </select>
        </label>
      )}
      <div className="public-form-grid">
        <label>
          What do you need?
          <select
            required
            name="service"
            value={service}
            onChange={(event) => setService(event.target.value)}
          >
            <option value="">Select a service</option>
            {services.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Budget range <span>(optional)</span>
          <select name="budget" defaultValue="">
            <option value="">Prefer not to say yet</option>
            <option>Under ₹25,000</option>
            <option>₹25,000 – ₹50,000</option>
            <option>₹50,000 – ₹1,00,000</option>
            <option>Above ₹1,00,000</option>
            <option>Not sure yet</option>
          </select>
        </label>
      </div>
      <label>
        Project description (20 characters minimum)
        <textarea
          name="message"
          required
          minLength={20}
          maxLength={10000}
          rows={quick ? 3 : 6}
          placeholder="Tell us about your project, goals, timeline or hiring needs..."
        />
      </label>
      {error && (
        <p className="public-form-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="public-form-success" role="status">
          {message}
        </p>
      )}
      <p className="public-form-privacy">
        Your details are used only to respond to this enquiry. See our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
      <button
        className="home-cta home-cta-primary"
        type="submit"
        disabled={submitting}
      >
        <span>{submitting ? "Sending…" : "Send inquiry"}</span>
        <b>→</b>
      </button>
    </form>
  );
}
