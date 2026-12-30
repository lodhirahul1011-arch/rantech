"use client";

import Link from "next/link";
import { FormEvent, useState, useSyncExternalStore } from "react";
import emailjs from "@emailjs/browser";
import type { PublicHomeData } from "@/lib/home/store";
import { initialHomeFooter } from "@/lib/home/end-seed";
import type { PublicPageData, PublicHiringPost } from "@/lib/home/public-page-store";
import { AgencyServicesSection } from "./agency-services-section";
import { formatAddress, formatPhone, slugify } from "@/lib/public/site-utils";
import { HomeFooter } from "./home-footer";

type DetailPageProps = {
  slug: string;
  fallback: { title: string; description: string; eyebrow: string; highlights: string[] };
  page: PublicPageData | null;
  home: PublicHomeData | null;
  hiringPosts: PublicHiringPost[];
};

export function DetailFooter({ home }: { home: PublicHomeData | null }) {
  return <HomeFooter
    section={home?.footer ?? initialHomeFooter}
    companyName={home?.companyName || "RanRek Technologies"}
    logo={home?.logo || ""}
    tagline={home?.tagline || "Rooted in Values. Driven by Technology."}
    contact={home?.contact ?? {
      email: "info.ranrekhtech@gmail.com",
      phone: "+91 79742 66346",
      address: "Krishak Nagar, Karond, Bhopal, Madhya Pradesh 462038",
      whatsapp: "+917974266346",
    }}
    socialLinks={home?.socialLinks ?? []}
  />;
}

export function DetailPage({ slug, fallback, page, home, hiringPosts }: DetailPageProps) {
  if (slug === "contact") return <ContactPage fallback={fallback} page={page} home={home} />;
  if (slug === "services") return <ServicesPage fallback={fallback} page={page} />;
  if (slug === "hiring") return <HiringPage fallback={fallback} page={page} hiringPosts={hiringPosts} />;
  if (slug === "offers") return <OffersPage fallback={fallback} page={page} home={home} />;
  return <ContentPage slug={slug} fallback={fallback} page={page} home={home} />;
}

function PageHero({ fallback, page }: { fallback: DetailPageProps["fallback"]; page: PublicPageData | null }) {
  return <section className="public-page-hero">
    <p className="public-page-eyebrow">{fallback.eyebrow}</p>
    <h1>{page?.title || fallback.title}</h1>
    <p className="public-page-intro">{page?.sections.find(section => section.body)?.body || fallback.description}</p>
    <ul className="public-page-highlights">{fallback.highlights.map(highlight => <li key={highlight}><span>✓</span>{highlight}</li>)}</ul>
  </section>;
}

function ServicesPage({ fallback, page }: Pick<DetailPageProps, "fallback" | "page">) {
  return <main className="public-page service-landing-page">
    <PageHero fallback={fallback} page={page} />
    <AgencyServicesSection />
  </main>;
}

function ContentPage({ slug, fallback, page, home }: Omit<DetailPageProps, "hiringPosts">) {
  const sectionItems = page?.sections.flatMap(section => section.items) ?? [];
  const blogItems = slug === "blog" ? (home?.blogs?.items ?? []).map(item => ({
    title: item.title,
    subtitle: item.subtitle,
    body: item.body,
    link: item.link,
    icon: "",
  })) : [];
  const cards = slug === "blog" && blogItems.length ? blogItems : sectionItems;
  const hasCMSCards = cards.length > 0;
  return <main className="public-page">
    <PageHero fallback={fallback} page={page} />
    {slug === "blog" ? (
      <section className="public-page-section public-insights">
        <div className="public-section-heading">
          <p>RanRek Journal</p>
          <h2>Useful ideas for better digital decisions</h2>
        </div>
        {hasCMSCards ? <div className="public-editorial-grid">
          {cards.map((item, index) => <article className={`public-editorial-card ${index === 0 ? "is-featured" : ""}`} key={`${item.title}-${index}`}>
            <div className="public-editorial-art" aria-hidden="true"><span>{String(index + 1).padStart(2, "0")}</span></div>
            <div className="public-editorial-copy">
              {item.subtitle && <p className="public-editorial-topic">{item.subtitle}</p>}
              <h3>{item.title}</h3>
              {item.body && <p>{item.body.split(/\n\s*\n/)[0]}</p>}
              <Link href={`/blog/${slugify(item.title)}`}>Read article <span>→</span></Link>
            </div>
          </article>)}
        </div> : <div className="public-editorial-grid">
          {["Technology", "Digital growth", "SEO", "Global hiring"].map((topic, index) => <article className={index === 0 ? "public-editorial-card is-featured" : "public-editorial-card"} key={topic}>
            <div className="public-editorial-art" aria-hidden="true"><span>{String(index + 1).padStart(2, "0")}</span></div>
            <div className="public-editorial-copy"><p className="public-editorial-topic">RanRek insight</p><h3>{topic}</h3><p>Practical guidance for choosing, building and improving the right digital experience.</p><Link href="/contact">Talk to our team <span>→</span></Link></div>
          </article>)}
        </div>}
      </section>
    ) : (
      <section className="public-page-section"><div className="public-page-grid">{hasCMSCards ? cards.map((item, index) => <article className="public-page-card" key={`${item.title}-${index}`}>
        {item.icon && <span className="public-page-card-icon" aria-hidden="true">{item.icon.slice(0, 1).toUpperCase()}</span>}
        {item.subtitle && <p className="public-page-card-subtitle">{item.subtitle}</p>}
        <h3>{item.title}</h3>
        {item.body && <p>{item.body}</p>}
        {item.link && <Link href={item.link}>Learn more →</Link>}
      </article>) : <article className="public-page-card"><h3>Ready to move forward</h3><p>Speak with our team and get a clear, practical next step tailored to your needs.</p><Link href="/contact">Start a conversation →</Link></article>}</div></section>
    )}
  </main>;
}

function HiringPage({ fallback, page, hiringPosts }: Pick<DetailPageProps, "fallback" | "page" | "hiringPosts">) {
  return <main className="public-page">
    <PageHero fallback={fallback} page={page} />
    <section className="public-page-section public-career">
      <div className="public-section-heading"><p>Hiring support</p><h2>The right people for your next chapter</h2></div>
      <div className="public-career-values">
        {[["01", "Define the role clearly", "We help you turn a hiring need into a clear role brief: responsibilities, must-have skills and what success looks like."], ["02", "Reach the right candidates", "Sourcing and screening support across locations, so you meet people who fit the role and your team."], ["03", "Decide with confidence", "Structured shortlists and interview coordination, with clear communication at every step."]].map(value => <article key={value[0]}><span>{value[0]}</span><h3>{value[1]}</h3><p>{value[2]}</p></article>)}
      </div>
      <div className="public-jobs">
        <div className="public-jobs-heading"><h2>Roles we are currently hiring for</h2><p>{hiringPosts.length ? `${hiringPosts.length} active role${hiringPosts.length === 1 ? "" : "s"}` : "Tell us about the role you need to fill"}</p></div>
        {hiringPosts.length ? hiringPosts.map(post => <article className="public-job" key={post.id}><div><h3>{post.title}</h3><p>{post.location} · {post.type}</p></div><p>{post.description}</p><Link href="/contact">Apply or ask <span>→</span></Link></article>) : <div className="public-empty-state"><h3>Need to hire for your team?</h3><p>Share the role, location and timeline, and we will help you plan the next step. Candidates can also send their profile for future roles.</p><Link className="home-cta home-cta-primary" href="/contact">Discuss your hiring need <span>→</span></Link></div>}
      </div>
    </section>
  </main>;
}

function OffersPage({ fallback, page, home }: Pick<DetailPageProps, "fallback" | "page" | "home">) {
  const offers = home?.offers ?? [];
  return <main className="public-page">
    <PageHero fallback={fallback} page={page} />
    <section className="public-page-section public-offers">
      <div className="public-section-heading"><p>Start here</p><h2>Begin with a free consultation</h2></div>
      {offers.length ? <div className="public-offers-grid">{offers.map((offer, index) => <article className={index === 0 ? "public-offer-card is-featured" : "public-offer-card"} key={offer.id}><div className="public-offer-top"><span>RanRek offer</span><strong>{offer.percent}%<small>OFF</small></strong></div><h3>{offer.title}</h3><p>{offer.text}</p><Link href="/contact">Discuss this offer <span>→</span></Link></article>)}</div> : <><div className="public-page-grid">{[["1. Tell us your goal", "Share what you want to build, improve or hire for — a website, software, marketing, SEO or a new team member. A few lines are enough to start."], ["2. Get a clear plan", "We discuss priorities, scope and a practical approach, then prepare a clear proposal for the agreed work — no obligation to proceed."], ["3. Build, launch, grow", "We deliver in agreed milestones, keep communication direct, and agree support options with you after launch."]].map(step => <article className="public-page-card" key={step[0]}><h3>{step[0]}</h3><p>{step[1]}</p></article>)}</div><div className="public-empty-state"><h3>Not sure where to start?</h3><p>Book a free consultation and we will help you map the next step for your business. Current promotions, when available, will be listed on this page.</p><Link className="home-cta home-cta-primary" href="/contact">Request a free consultation <span>→</span></Link></div></>}
    </section>
  </main>;
}

function ContactPage({ fallback, page, home }: Pick<DetailPageProps, "fallback" | "page" | "home">) {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const contact = {
    email: home?.contact.email || "info.ranrekhtech@gmail.com",
    phone: formatPhone(home?.contact.phone || "+91 79742 66346"),
    address: formatAddress(home?.contact.address || ""),
    whatsapp: home?.contact.whatsapp || "+917974266346",
  };
  // Allow service pages to preselect the enquiry type, e.g. /contact?service=Website
  const requestedService = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("service") ?? "",
    () => "",
  );
  const [serviceOverride, setServiceOverride] = useState<string | null>(null);
  const service = serviceOverride ?? requestedService;
  const setService = (value: string) => setServiceOverride(value);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true); setError(""); setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const details = {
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
      message: [message, details.service && `Service needed: ${details.service}`, details.budget && `Budget range: ${details.budget}`, details.preferredContact && `Preferred contact: ${details.preferredContact}`].filter(Boolean).join("\n\n"),
    };
    try {
      const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
      const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
      const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
      if (!serviceId || !templateId || !publicKey) {
        throw new Error("Email service is not configured. Please contact us directly.");
      }

      await emailjs.send(serviceId, templateId, templateParams, publicKey);
      formElement.reset();
      setMessage("Thank you — your inquiry was emailed to our team. We will be in touch soon.");
      setService("");

      try {
        const response = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: templateParams.name,
            email: templateParams.email,
            phone: templateParams.phone === "Not provided" ? "" : templateParams.phone,
            message,
            ...details,
            source: "contact",
          }),
        });
        if (!response.ok) {
          setError("Your email was sent, but we could not save the inquiry to our records.");
        }
      } catch {
        setError("Your email was sent, but we could not save the inquiry to our records.");
      }
    } catch {
      const emailJsConfigured =
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID &&
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID &&
        process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
      setError(emailJsConfigured
        ? "Unable to send your inquiry. Please try again or contact us directly."
        : "Email service is not configured. Please contact us directly.");
    }
    finally { setSubmitting(false); }
  }
  return <main className="public-page">
    <PageHero fallback={fallback} page={page} />
    <section className="public-page-section public-contact">
      <div className="public-contact-copy">
        <p className="public-contact-eyebrow">Start a conversation</p>
        <h2>Tell us what you want to build, improve or hire for.</h2>
        <p>Share a few details and our team will help you define the next clear step.</p>
        <div className="public-contact-details">
          <a href={`mailto:${contact.email}`}><span>EMAIL</span><strong>{contact.email}</strong></a>
          <a href="mailto:lodhirahul7002@gmail.com"><span>EMAIL</span><strong>lodhirahul7002@gmail.com</strong></a>
          <a href={`tel:${contact.phone.replace(/[^+0-9]/g, "")}`}><span>PHONE</span><strong>{contact.phone}</strong></a>
          <a href="tel:+917692937264"><span>PHONE</span><strong>+91 76929 37264</strong></a>
          <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><span>WHATSAPP</span><strong>Chat with our team</strong></a>
          <div><span>LOCATION</span><strong>{contact.address}</strong></div>
        </div>
      </div>
      <form className="public-contact-form" onSubmit={submit}>
        <div className="public-form-grid"><label>Full name<input name="name" required maxLength={200} autoComplete="name" placeholder="Your name" /></label><label>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@company.com" /></label></div>
        <label>Phone number <span>(optional)</span><input name="phone" type="tel" maxLength={50} autoComplete="tel" placeholder="+91 00000 00000" /></label>
        <div className="public-form-grid">
          <label>What do you need?
            <select name="service" value={service} onChange={event => setService(event.target.value)}>
              <option value="">Select a service</option>
              <option>Website development</option>
              <option>Custom software / app</option>
              <option>Digital marketing &amp; lead generation</option>
              <option>SEO &amp; local business optimisation</option>
              <option>Hiring support</option>
              <option>Something else</option>
            </select>
          </label>
          <label>Budget range <span>(optional)</span>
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
        <label>Preferred contact method
          <select name="preferredContact" defaultValue="">
            <option value="">No preference</option>
            <option>Phone call</option>
            <option>WhatsApp</option>
            <option>Email</option>
          </select>
        </label>
        <label>How can we help?<textarea name="message" required minLength={20} maxLength={10000} rows={7} placeholder="Tell us about your project, goals, timeline or hiring needs..." /></label>
        {error && <p className="public-form-error" role="alert">{error}</p>}
        {message && <p className="public-form-success" role="status">{message}</p>}
        <p className="public-form-privacy">Your details are used only to respond to this enquiry. See our <Link href="/privacy">Privacy Policy</Link>.</p>
        <button className="home-cta home-cta-primary" type="submit" disabled={submitting}><span>{submitting ? "Sending…" : "Send inquiry"}</span><b>→</b></button>
      </form>
    </section>
  </main>;
}
