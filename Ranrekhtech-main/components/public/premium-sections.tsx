"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, MessageCircle } from "lucide-react";

export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);
  return <div ref={ref} className="premium-scroll-progress" aria-hidden="true" />;
}

export function FloatingWhatsApp({ number }: { number: string }) {
  const digits = number.replace(/\D/g, "");
  return <a className="floating-whatsapp" href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" aria-label="Chat with RanRek Technologies on WhatsApp">
    <MessageCircle aria-hidden="true" />
    <span>WhatsApp</span>
  </a>;
}

export function OurWorkSection() {
  return <section className="premium-section our-work" id="work" aria-labelledby="our-work-title">
    <div className="premium-inner">
      <header className="premium-heading">
        <p>Our Work</p>
        <h2 id="our-work-title">Selected projects and technical demonstrations</h2>
        <div>Client work is published only when evidence and permission are available.</div>
      </header>
      <div className="project-filter" aria-label="Project categories">
        {["All", "Website", "Software", "Mobile"].map((category, index) => <button type="button" className={index === 0 ? "is-active" : ""} key={category}>{category}</button>)}
      </div>
      <article className="project-card">
        <div className="project-preview" aria-label="RanRek website demonstration preview">
          <div className="project-browser"><span /><span /><span /></div>
          <div className="project-preview-layout"><div /><div><b /><b /><b /></div></div>
        </div>
        <div className="project-copy">
          <p className="project-label">Demonstration Project · Internal</p>
          <h3>RanRek Technology Agency Website</h3>
          <dl>
            <div><dt>Objective</dt><dd>Create a clear, responsive digital presence for the agency.</dd></div>
            <div><dt>Solution</dt><dd>CMS-backed content, accessible navigation and a lead-generation journey.</dd></div>
            <div><dt>Technology</dt><dd>Next.js, React, MongoDB, GSAP</dd></div>
            <div><dt>Verified results</dt><dd>Not claimed; pending measured production evidence.</dd></div>
          </dl>
          <div className="project-actions"><Link href="/" className="premium-button secondary">Live demo <ArrowUpRight aria-hidden="true" /></Link><Link href="/contact?service=Business%20Website" className="premium-button">View case study <ArrowUpRight aria-hidden="true" /></Link></div>
        </div>
      </article>
    </div>
  </section>;
}

export function PricingSection() {
  const packages = [
    ["Business Website", "Planning, responsive design and essential conversion sections", "Request a Quote"],
    ["E-commerce Website", "Catalog structure, cart and checkout integration planning", "Request a Quote"],
    ["Custom Software", "Discovery, scoped workflows and tailored integrations", "Request a Quote"],
    ["Mobile Application", "Product planning and cross-platform application delivery", "Request a Quote"],
    ["SEO & Digital Marketing", "Technical audit, on-page and campaign planning", "Request a Quote"],
    ["Enterprise Solutions", "Architecture, integrations and support planning", "Request a Quote"],
  ] as const;
  return <section className="premium-section pricing-section" id="pricing" aria-labelledby="pricing-title">
    <div className="premium-inner">
      <header className="premium-heading"><p>Transparent Engagement</p><h2 id="pricing-title">Choose a starting point</h2><div>Final scope and pricing are confirmed after requirements are understood.</div></header>
      <div className="pricing-grid">{packages.map(([name, scope, price]) => <article className="pricing-card" key={name}><h3>{name}</h3><p>{scope}</p><ul><li><Check aria-hidden="true" />Defined discovery and scope</li><li><Check aria-hidden="true" />Delivery milestones</li><li><Check aria-hidden="true" />Launch and support terms confirmed in proposal</li></ul><strong>{price}</strong><Link className="premium-button" href={`/contact?service=${encodeURIComponent(name)}`}>Request a Quote</Link></article>)}</div>
    </div>
  </section>;
}

export function WorkflowSection() {
  const steps = [
    ["Discovery", "Goals, stakeholders and constraints"],
    ["Requirements", "Scope, priorities and acceptance criteria"],
    ["Strategy & Design", "Information architecture and UI/UX"],
    ["Development", "Iterative implementation"],
    ["Quality Assurance", "Functional, responsive and security checks"],
    ["Launch", "Deployment and handover"],
    ["Support", "Maintenance and improvements"],
  ] as const;
  return <section className="premium-section workflow-section" id="workflow" aria-labelledby="workflow-title">
    <div className="premium-inner">
      <header className="premium-heading"><p>How We Work</p><h2 id="workflow-title">A clear path from idea to launch</h2></header>
      <ol className="workflow-timeline">{steps.map(([title, body], index) => <li key={title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}</ol>
    </div>
  </section>;
}
