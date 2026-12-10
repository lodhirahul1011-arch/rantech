"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import emailjs from "@emailjs/browser";
import type { PublicHomeData } from "@/lib/home/store";
import type { PublicPageData, PublicHiringPost } from "@/lib/home/public-page-store";
import { AgencyServicesSection } from "./agency-services-section";
import { SocialLinks } from "./social-links";

type DetailPageProps = {
  slug: string;
  fallback: { title: string; description: string; eyebrow: string; highlights: string[] };
  page: PublicPageData | null;
  home: PublicHomeData | null;
  hiringPosts: PublicHiringPost[];
};

export function DetailFooter({ home }: { home: PublicHomeData | null }) {
  const socialLinks = home?.socialLinks.length ? home.socialLinks : [
    { platform: "Instagram", url: "https://www.instagram.com/lodhi2449" },
    { platform: "Twitter/X", url: "https://x.com/RanRekTechnolo" },
    { platform: "WhatsApp", url: "https://wa.me/917692937264" },
  ];
  const contact = {
    email: home?.contact.email || "lodhirahul7002@gmail.com",
    phone: home?.contact.phone || "+91 7692937264",
    address: home?.contact.address || "Krishak Nagar Karond Bhopal Mp 462038",
  };
  return <footer className="detail-footer" aria-label="RanRek Technologies footer">
    <div className="detail-footer-inner">
      <div className="detail-footer-brand"><Link href="/">RanRek Technologies</Link><p>Rooted in Values. Driven by Technology. A connected team for software, digital growth and global hiring.</p><SocialLinks links={socialLinks} label="RanRek social media" /></div>
      <div className="detail-footer-contact">
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
        <a href={`tel:${contact.phone.replace(/[^+0-9]/g, "")}`}>{contact.phone}</a>
        <address>{contact.address}</address>
      </div>
      <p className="detail-footer-copy">Copyright {new Date().getFullYear()} RanRek Technologies. All rights reserved.</p>
    </div>
  </footer>;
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
              {item.body && <p>{item.body}</p>}
              {item.link ? <Link href={item.link}>Read article <span>→</span></Link> : <Link href="/contact">Discuss this topic <span>→</span></Link>}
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
      <div className="public-section-heading"><p>Careers at RanRek</p><h2>Do meaningful work with a connected team</h2></div>
      <div className="public-career-values">
        {[["01", "Build with purpose", "Create useful technology that helps businesses and people make progress."], ["02", "Grow together", "Learn across disciplines and be supported by a collaborative team."], ["03", "Work with clarity", "Clear ownership, honest communication and practical decisions."]].map(value => <article key={value[0]}><span>{value[0]}</span><h3>{value[1]}</h3><p>{value[2]}</p></article>)}
      </div>
      <div className="public-jobs">
        <div className="public-jobs-heading"><h2>Open opportunities</h2><p>{hiringPosts.length ? `${hiringPosts.length} active role${hiringPosts.length === 1 ? "" : "s"}` : "Fresh opportunities are coming soon"}</p></div>
        {hiringPosts.length ? hiringPosts.map(post => <article className="public-job" key={post.id}><div><h3>{post.title}</h3><p>{post.location} · {post.type}</p></div><p>{post.description}</p><Link href="/contact">Apply or ask <span>→</span></Link></article>) : <div className="public-empty-state"><h3>No public openings right now</h3><p>Send us your profile and we will keep you in mind for future roles.</p><Link className="home-cta home-cta-primary" href="/contact">Share your profile <span>→</span></Link></div>}
      </div>
    </section>
  </main>;
}

function OffersPage({ fallback, page, home }: Pick<DetailPageProps, "fallback" | "page" | "home">) {
  const offers = home?.offers ?? [];
  return <main className="public-page">
    <PageHero fallback={fallback} page={page} />
    <section className="public-page-section public-offers">
      <div className="public-section-heading"><p>Special opportunities</p><h2>Choose the support that fits your next move</h2></div>
      {offers.length ? <div className="public-offers-grid">{offers.map((offer, index) => <article className={index === 0 ? "public-offer-card is-featured" : "public-offer-card"} key={offer.id}><div className="public-offer-top"><span>RanRek offer</span><strong>{offer.percent}%<small>OFF</small></strong></div><h3>{offer.title}</h3><p>{offer.text}</p><Link href="/contact">Discuss this offer <span>→</span></Link></article>)}</div> : <div className="public-empty-state"><h3>Explore tailored project packages</h3><p>There are no scheduled promotions right now. Tell us what you need and we will prepare a clear proposal.</p><Link className="home-cta home-cta-primary" href="/contact">Request a proposal <span>→</span></Link></div>}
    </section>
  </main>;
}

function ContactPage({ fallback, page, home }: Pick<DetailPageProps, "fallback" | "page" | "home">) {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const contact = {
    email: home?.contact.email || "lodhirahul7002@gmail.com",
    phone: home?.contact.phone || "+91 7692937264",
    address: home?.contact.address || "Krishak Nagar Karond Bhopal Mp 462038",
    whatsapp: home?.contact.whatsapp || "+917692937264",
  };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true); setError(""); setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const templateParams = {
      name: String(form.get("name") || "").trim(),
      email: String(form.get("email") || "").trim(),
      phone: String(form.get("phone") || "").trim() || "Not provided",
      message: String(form.get("message") || "").trim(),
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
      setMessage("Your inquiry was emailed to our team. We will be in touch soon.");

      try {
        const response = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...templateParams,
            phone: templateParams.phone === "Not provided" ? "" : templateParams.phone,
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
          <a href={`tel:${contact.phone.replace(/[^+0-9]/g, "")}`}><span>PHONE</span><strong>{contact.phone}</strong></a>
          <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><span>WHATSAPP</span><strong>Chat with our team</strong></a>
          <div><span>LOCATION</span><strong>{contact.address}</strong></div>
        </div>
      </div>
      <form className="public-contact-form" onSubmit={submit}>
        <div className="public-form-grid"><label>Full name<input name="name" required maxLength={200} autoComplete="name" placeholder="Your name" /></label><label>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@company.com" /></label></div>
        <label>Phone number <span>(optional)</span><input name="phone" maxLength={50} autoComplete="tel" placeholder="+91 00000 00000" /></label>
        <label>How can we help?<textarea name="message" required minLength={20} maxLength={10000} rows={7} placeholder="Tell us about your project, goals, timeline or hiring needs..." /></label>
        {error && <p className="public-form-error" role="alert">{error}</p>}
        {message && <p className="public-form-success" role="status">{message}</p>}
        <button className="home-cta home-cta-primary" type="submit" disabled={submitting}><span>{submitting ? "Sending…" : "Send inquiry"}</span><b>→</b></button>
      </form>
    </section>
  </main>;
}
