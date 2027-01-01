"use client";

import { Mail, Phone, MessageCircle, MapPin } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { HomeServiceFeatures } from "./home-service-features";
import { Packages } from "./studio";
import { Enquiry } from "./enquiry";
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
  if (slug === "services") return <ServicesPage home={home} fallback={fallback} page={page} />;
  if (slug === "hiring") return <HiringPage fallback={fallback} page={page} hiringPosts={hiringPosts} />;
  if (slug === "offers") return <OffersPage fallback={fallback} page={page} home={home} />;
  return <ContentPage slug={slug} fallback={fallback} page={page} home={home} />;
}

function PageHero({ fallback, page, showEyebrow = true }: { showEyebrow?: boolean; fallback: DetailPageProps["fallback"]; page: PublicPageData | null }) {
  return <section className="public-page-hero">
    {showEyebrow && <p className="public-page-eyebrow">{fallback.eyebrow}</p>}
    <h1>{page?.title || fallback.title}</h1>
    <p className="public-page-intro">{page?.sections.find(section => section.body)?.body || fallback.description}</p>
    <ul className="public-page-highlights">{fallback.highlights.map(highlight => <li key={highlight}><span>✓</span>{highlight}</li>)}</ul>
  </section>;
}

function ServicesPage({ fallback, page, home }: Pick<DetailPageProps, "fallback" | "page" | "home">) {
  return <main className="public-page service-landing-page">
    <div className="services-overview">
      <PageHero showEyebrow={false} fallback={fallback} page={page} />
      <Packages />
    </div>
    <AgencyServicesSection />{home?.serviceFeatures && <HomeServiceFeatures section={home.serviceFeatures} />}
  </main>;
}

function ContentPage({ slug, fallback, page, home }: Omit<DetailPageProps, "hiringPosts">) {
  const sectionItems = page?.sections.flatMap(section => section.items) ?? [];
  const blogItems = slug === "blog" ? (home?.blogs?.items ?? []).map(item => ({
    title: item.title,
    subtitle: item.subtitle,
    body: item.body,
    link: item.link,
    icon: item.icon,
  })) : [];
  const cards = slug === "blog" && blogItems.length ? blogItems : sectionItems;
  const hasCMSCards = cards.length > 0;
  return <main className="public-page">
    {slug !== "blog" && <PageHero fallback={fallback} page={page} />}
    {slug === "blog" ? (
      <section className="public-page-section public-insights">
        <header className="journal-intro">
          <h1>{page?.title || fallback.title.replace(/^Blog: /, "")}</h1>
          <p>{page?.sections.find(section => section.body)?.body || fallback.description}</p>
        </header>
        {hasCMSCards ? <div className="public-editorial-grid">
          {cards.slice(0, 3).map((item, index) => <article className="public-editorial-card" key={`${item.title}-${index}`}>
            <div className="public-editorial-art" aria-hidden="true">{blogItems.length && home?.blogs?.items[index]?.image ? <Image src={home.blogs.items[index].image} alt="" fill sizes="(max-width:760px) 92vw, 34vw" unoptimized={home.blogs.items[index].image.startsWith("/api/media/")} /> : <span>{String(index + 1).padStart(2, "0")}</span>}</div>
            <div className="public-editorial-copy">
              {item.subtitle && <p className="public-editorial-topic">{item.icon} {item.subtitle}</p>}
              <h3>{item.title}</h3>
              {item.body && <p>{item.body.split(/\n\s*\n/)[0]}</p>}
              <Link href={`/blog/${slugify(item.title)}`}>Read article <span>→</span></Link>
            </div>
          </article>)}
        </div> : <div className="public-editorial-grid">
          {["Technology", "Digital growth", "SEO"].map((topic, index) => <article className="public-editorial-card" key={topic}>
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
  const steps = [
    ["Define the role", "Set responsibilities, essential skills and what success looks like for your new hire."],
    ["Find the right candidates", "We source and screen candidates across locations against your role brief."],
    ["Choose your next hire", "Compare shortlists and coordinate interviews with our team."],
  ];
  return <main className="public-page hiring-page">
    <div className="hiring-overview">
      <section className="hiring-intro">
        <p className="public-page-eyebrow">{fallback.eyebrow}</p>
        <h1>{page?.title || fallback.title}</h1>
        <p>{page?.sections.find(section => section.body)?.body || fallback.description}</p>
        <Link href="/contact" className="home-cta home-cta-primary">Discuss your hiring needs <span aria-hidden="true">?</span></Link>
        {!hiringPosts.length && <p className="hiring-note">Looking for work? <Link href="/contact">Share your profile</Link> for future roles.</p>}
      </section>
      <ol className="hiring-steps" aria-label="Hiring process">
        {steps.map(([title, description], index) => (
          <li key={title}>
            <span aria-hidden="true">0{index + 1}</span>
            <div><h2>{title}</h2><p>{description}</p></div>
          </li>
        ))}
      </ol>
      {hiringPosts.length > 0 && (
        <details className="hiring-openings">
          <summary>View open roles ({hiringPosts.length})</summary>
          {hiringPosts.map(post => <article className="public-job" key={post.id}><div><h3>{post.title}</h3><p>{post.location} · {post.type}</p></div><p>{post.description}</p><Link href="/contact">Apply or ask <span>→</span></Link></article>)}
        </details>
      )}
    </div>
  </main>;
}

function OffersPage({ fallback, page, home }: Pick<DetailPageProps, "fallback" | "page" | "home">) {
  const offers = home?.offers ?? [];
  const steps = [
    ["Tell us your goal", "Share a few lines about the website, software, marketing campaign or new hire you have in mind."],
    ["Get a clear plan", "We discuss priorities and scope, then send you a proposal. You decide whether to proceed."],
    ["Build, launch, grow", "We agree on milestones, keep you updated and plan the support you need after launch."],
  ];
  return <main className="consultation-page">
    <header className="consultation-heading">
      <h1>{page?.title || fallback.title}</h1>
      <p>{page?.sections.find(section => section.body)?.body || fallback.description}</p>
    </header>
    {offers.length ? (
      <div className="public-offers-grid">{offers.map((offer, index) => <article className={index === 0 ? "public-offer-card is-featured" : "public-offer-card"} key={offer.id}><div className="public-offer-top"><span>RanRek offer</span><strong>{offer.percent}%<small>OFF</small></strong></div><h3>{offer.title}</h3><p>{offer.text}</p><Link href="/contact">Discuss this offer <span>→</span></Link></article>)}</div>
    ) : (
      <>
        <ol className="consultation-steps" aria-label="How it works">
          {steps.map(([title, body], index) => (
            <li key={title}>
              <span aria-hidden="true">0{index + 1}</span>
              <h2>{title}</h2>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        <Link className="home-cta home-cta-primary" href="/contact">
          Request a free consultation <span aria-hidden="true">&rarr;</span>
        </Link>
      </>
    )}
  </main>;
}

function ContactPage({ fallback, page, home }: Pick<DetailPageProps, "fallback" | "page" | "home">) {
  const contact = {
    email: home?.contact.email || "info.ranrekhtech@gmail.com",
    phone: formatPhone(home?.contact.phone || "+91 79742 66346"),
    address: formatAddress(home?.contact.address || ""),
    whatsapp: home?.contact.whatsapp || "+917974266346",
  };
  return <main className="contact-layout">
    <section className="contact-info">
      <h1>{page?.title || fallback.title}</h1>
      <p>{page?.sections.find(section => section.body)?.body || fallback.description}</p>
      <dl>
        <div>
          <dt><Mail />Email</dt>
          <dd><a href={`mailto:${contact.email}`}>{contact.email}</a></dd>
          <dd><a href="mailto:lodhirahul7002@gmail.com">lodhirahul7002@gmail.com</a></dd>
        </div>
        <div>
          <dt><Phone />Phone</dt>
          <dd><a href={`tel:${contact.phone.replace(/[^+0-9]/g, "")}`}>{contact.phone}</a></dd>
          <dd><a href="tel:+917692937264">+91 76929 37264</a></dd>
        </div>
        <div>
          <dt><MessageCircle />WhatsApp</dt>
          <dd><a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">Chat with our team &rarr;</a></dd>
        </div>
        <div>
          <dt><MapPin />Location</dt>
          <dd>{contact.address}</dd>
        </div>
      </dl>
    </section>
    <Enquiry />
  </main>;
}
