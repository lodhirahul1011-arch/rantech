"use client";
import { quote,topic } from "@/lib/public/packages";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { PublicHomeData } from "@/lib/home/store";
import { HomeIcon } from "./home-icon";
type Showcase = NonNullable<PublicHomeData["serviceShowcase"]>;
const query = "(min-width: 1000px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";
const subscribe = (notify: () => void) => { const media = window.matchMedia(query); media.addEventListener("change", notify); return () => media.removeEventListener("change", notify); };
function ServiceVisual({ item, companyName }: { item: Showcase["items"][number]; companyName: string }) {
  if (item.image) return <div className="showcase-upload"><Image src={item.image} alt={item.preview.caption || item.title} width={1100} height={760} sizes="(max-width: 760px) 90vw, 48vw" unoptimized={item.image.startsWith("/api/media/")} /></div>;
  const preview = item.preview;
  const points = preview.chartValues.map((n, i, a) => (16 + i * 468 / Math.max(1, a.length - 1)) + "," + (145 - n * 1.2)).join(" ");
  return <figure className="showcase-device"><div className="showcase-device-screen"><div className="showcase-window"><span aria-hidden="true"><i /><i /><i /></span><p>{companyName}</p><span>{preview.workspace}</span></div><div className="showcase-device-body"><aside aria-hidden="true">{preview.navigation.map((label, i) => <span key={i}><HomeIcon name={i === 0 ? item.icon : "check"} />{label}</span>)}</aside><div className="showcase-device-main"><h4>{preview.heading}</h4><div className="showcase-metrics">{preview.metrics.map((m, i) => <div key={i}><small>{m.label}</small><strong>{m.value}</strong><span>{m.detail}</span></div>)}</div><div className="showcase-chart"><p>{preview.chartTitle}</p><svg viewBox="0 0 500 160" aria-hidden="true">{[35, 85, 135].map(y => <line key={y} x1="0" x2="500" y1={y} y2={y} stroke="currentColor" opacity=".1" />)}<polyline points={points} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg></div></div></div></div><figcaption>{preview.caption}</figcaption></figure>;
}
export function HomeServicesShowcase({ section, companyName }: { section: Showcase; companyName: string }) {
  const enhanced = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), progress = useRef<HTMLSpanElement>(null);
  const count = section.items.length;
  useEffect(() => {
    if (enhanced || !track.current || !window.IntersectionObserver) return;
    const root = track.current;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { (entry.target as HTMLElement).dataset.revealed = "true"; observer.unobserve(entry.target); } });
    }, { threshold: .08 });
    root.dataset.reveal = "true";
    root.querySelectorAll(".service-showcase-panel").forEach(panel => observer.observe(panel));
    return () => { observer.disconnect(); delete root.dataset.reveal; };
  }, [enhanced, count]);
  useEffect(() => {
    if (!enhanced || !count) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const root = track.current, pinned = stage.current;
      if (!root || !pinned) return;
      const top = parseFloat(getComputedStyle(pinned).top) || 0;
      const fraction = Math.max(0, Math.min(1, (top - root.getBoundingClientRect().top) / Math.max(1, root.offsetHeight - pinned.offsetHeight)));
      const next = Math.min(count - 1, Math.floor(fraction * count));
      setActive(previous => previous === next ? previous : next);
      progress.current?.style.setProperty("--service-progress", String(Math.max(1 / count, fraction)));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(measure); };
    window.addEventListener("scroll", queue, { passive: true }); window.addEventListener("resize", queue); measure();
    return () => { window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); cancelAnimationFrame(frame); };
  }, [enhanced, count]);
  const choose = (index: number) => {
    const root = track.current, pinned = stage.current;
    if (!root || !pinned) return;
    const top = parseFloat(getComputedStyle(pinned).top) || 0;
    const distance = root.offsetHeight - pinned.offsetHeight;
    window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - top + distance * (index + .12) / count, behavior: "smooth" });
  };
  if (!count) return null;
  return <section className={"home-service-showcase" + (enhanced ? " is-enhanced" : "")} aria-labelledby="service-showcase-title">
    <div className="service-showcase-track" ref={track} style={enhanced ? { height: (count * 85 + 15) + "svh" } : undefined}>
      <div className="service-showcase-stage" ref={stage}>
        <header className="service-showcase-heading">{section.highlights[0] && <p className="service-showcase-eyebrow"><span />{section.highlights[0]}</p>}<div><h2 id="service-showcase-title">{section.title}<span>{section.subtitle}</span></h2><p>{section.body}</p></div></header>
        <div className="service-showcase-progress" aria-hidden="true"><span ref={progress} /></div>
        <div className="service-showcase-panels">{section.items.map((item, i) => <article key={i} className="service-showcase-panel" hidden={enhanced && active !== i} data-service-index={i} aria-labelledby={"showcase-service-" + i}>
          <div className="service-showcase-visual"><ServiceVisual item={item} companyName={companyName} /></div>
          <div className="service-showcase-copy"><span className="service-showcase-number">{String(i + 1).padStart(2, "0")}</span><p className="service-showcase-name">{item.title}</p><h3 id={"showcase-service-" + i}>{item.subtitle}</h3><p className="service-showcase-description">{item.body}</p><ul className="service-showcase-features">{item.preview.workflow.map((f, j) => <li key={j}>{f}</li>)}</ul><div className="service-showcase-buttons">{item.buttons.map((button, j) => <Link key={j} href={button.href === "/contact" ? quote(topic(item.title)) : button.href} className={"showcase-button " + (button.variant === "primary" ? "is-primary" : "is-secondary")}>{button.label}<HomeIcon /></Link>)}</div></div>
        </article>)}</div>
        {enhanced && <nav className="service-showcase-navigation" aria-label="Service showcase">{section.items.map((item, i) => <button key={i} type="button" aria-current={active === i ? "step" : undefined} onClick={() => choose(i)}><span>{String(i + 1).padStart(2, "0")}</span>{item.title}</button>)}</nav>}
      </div>
    </div>
  </section>;
}
