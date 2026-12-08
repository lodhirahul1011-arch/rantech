"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { HomeIcon } from "./home-icon";
import type { PublicHomeData } from "@/lib/home/store";
const subscribeMobile = (notify: () => void) => { const m = window.matchMedia("(max-width: 760px)"); m.addEventListener("change", notify); return () => m.removeEventListener("change", notify); };
export function HomeServiceFeatures({ section }: { section: NonNullable<PublicHomeData["serviceFeatures"]> }) {
  const [service, setService] = useState(0), [feature, setFeature] = useState(0);
  const horizontal = useSyncExternalStore(subscribeMobile, () => window.matchMedia("(max-width: 760px)").matches, () => false);
  const list = useRef<HTMLDivElement>(null);
  const group = section.featureGroups[service] ?? section.featureGroups[0];
  const selected = group?.features[feature] ?? group?.features[0];
  if (!group || !selected) return null;
  const selectFeature = (index: number, focus = false) => { setFeature(index); const button = list.current?.querySelectorAll<HTMLButtonElement>("button")[index]; if (focus) button?.focus(); button?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" }); };
  return <section className="home-service-features" aria-labelledby="service-features-title"><div className="service-features-inner">
    <header className="service-features-heading">{section.highlights[0] && <p>{section.highlights[0]}</p>}<h2 id="service-features-title">{section.title}<span>{section.subtitle}</span></h2><div>{section.body}</div></header>
    <div className="feature-service-tabs" role="tablist" aria-label="Choose a service" onKeyDown={e => { const next = e.key === "ArrowRight" ? (service + 1) % section.featureGroups.length : e.key === "ArrowLeft" ? (service - 1 + section.featureGroups.length) % section.featureGroups.length : e.key === "Home" ? 0 : e.key === "End" ? section.featureGroups.length - 1 : -1; if (next >= 0) { e.preventDefault(); setService(next); setFeature(0); list.current?.scrollTo({ top: 0, left: 0 }); document.getElementById("feature-service-tab-" + next)?.focus(); } }}>
      {section.featureGroups.map((g, i) => <button key={i} role="tab" id={"feature-service-tab-" + i} aria-controls="feature-service-group" aria-selected={service === i} tabIndex={service === i ? 0 : -1} onClick={() => { setService(i); setFeature(0); list.current?.scrollTo({ top: 0, left: 0 }); }}>{g.name}</button>)}
    </div>
    <div className="service-features-grid" role="tabpanel" id="feature-service-group" aria-labelledby={"feature-service-tab-" + service}>
      <div className="feature-selector" ref={list} role="tablist" aria-label={group.name + " features"} aria-orientation={horizontal ? "horizontal" : "vertical"} onKeyDown={e => { const next = ["ArrowDown", "ArrowRight"].includes(e.key) ? (feature + 1) % group.features.length : ["ArrowUp", "ArrowLeft"].includes(e.key) ? (feature - 1 + group.features.length) % group.features.length : e.key === "Home" ? 0 : e.key === "End" ? group.features.length - 1 : -1; if (next >= 0) { e.preventDefault(); selectFeature(next, true); } }}>
        {group.features.map((item, i) => <button key={service + "-" + i} role="tab" id={"service-feature-tab-" + i} aria-controls="service-feature-panel" aria-selected={feature === i} tabIndex={feature === i ? 0 : -1} onClick={() => selectFeature(i)}><span className="feature-selector-number">{String(i + 1).padStart(2, "0")}</span><span><strong>{item.title}</strong><small>{item.subtitle}</small></span><HomeIcon /></button>)}
      </div>
      <article className="service-feature-panel" role="tabpanel" id="service-feature-panel" aria-labelledby={"service-feature-tab-" + feature} key={service + "-" + feature}>
        <div className="service-feature-copy"><p className="service-feature-count"><span>{String(feature + 1).padStart(2, "0")}</span> / {String(group.features.length).padStart(2, "0")}</p><h3>{selected.title}</h3><h4>{selected.subtitle}</h4><p className="service-feature-body">{selected.body}</p><div className="service-feature-buttons">{selected.buttons.map((button, i) => <Link key={i} className={"showcase-button " + (button.variant === "primary" ? "is-primary" : "is-secondary")} href={button.href}>{button.label}<HomeIcon /></Link>)}</div></div>
        <div className="service-feature-visual">{selected.image ? <Image src={selected.image} alt={selected.imageAlt} width={1100} height={850} sizes="(max-width: 760px) 90vw, 40vw" unoptimized={selected.image.startsWith("/api/media/")} /> : <div className="feature-illustration" role="img" aria-label={selected.imageAlt || selected.title}><div className="feature-illustration-bar"><span><i /><i /><i /></span><HomeIcon name="sparkle" /></div><div className="feature-illustration-content"><p>{group.name}</p><div className="feature-illustration-icon"><HomeIcon name={["code", "marketing", "search", "people"][service % 4]} /></div><h4>{selected.title}</h4><div className="feature-illustration-lines" aria-hidden="true"><span /><span /><span /></div><div className="feature-illustration-cards" aria-hidden="true"><div><HomeIcon name="check" /></div><div><HomeIcon name="people" /></div><div><HomeIcon name="sparkle" /></div></div><p>{selected.subtitle}</p></div></div>}</div>
      </article>
    </div>
  </div></section>;
}
