"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { HomeIcon } from "./home-icon";
import { DashboardPreview } from "./dashboard-preview";
import type { PublicHomeData } from "@/lib/home/store";

const motionQuery = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (listener: () => void) => { const m = window.matchMedia(motionQuery); m.addEventListener("change", listener); return () => m.removeEventListener("change", listener); };
export function HomeHero({ data }: { data: PublicHomeData }) {
  const hero = data.hero!;
  const stage = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const [activeIndex, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => true);
  const count = hero.items.length;
  const active = activeIndex % Math.max(1, count);
  const item = hero.items[active % Math.max(1, count)];
  useEffect(() => {
    if (count < 2 || paused || hovered || focused || reduced) return;
    const timer = setInterval(() => { if (!document.hidden) setActive(n => (n + 1) % count); }, 6500);
    return () => clearInterval(timer);
  }, [count, paused, hovered, focused, reduced]);
  useEffect(() => {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    const element = root.current;
    if (!element) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = element.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width, y = (event.clientY - bounds.top) / bounds.height;
        element.style.setProperty("--glow-x", x * 100 + "%"); element.style.setProperty("--glow-y", y * 100 + "%");
        stage.current?.style.setProperty("--ry", (x - .5) * 2 + "deg"); stage.current?.style.setProperty("--rx", (.5 - y) * 1.5 + "deg");
      });
    };
    const reset = () => { stage.current?.style.setProperty("--rx", "0deg"); stage.current?.style.setProperty("--ry", "0deg"); };
    element.addEventListener("pointermove", move); element.addEventListener("pointerleave", reset);
    return () => { cancelAnimationFrame(frame); element.removeEventListener("pointermove", move); element.removeEventListener("pointerleave", reset); };
  }, [reduced]);
  function choose(index: number) { setActive(index); setPaused(true); }
  return <section className="home-hero" ref={root} aria-labelledby="home-headline">
    <div className="home-hero-content">
      {data.tagline && <p className="home-tagline"><span /><span>{data.tagline}</span></p>}
      <h1 id="home-headline" className="home-headline"><span>{hero.title}</span><span className="home-accent">{hero.subtitle}</span></h1>
      {hero.body && <p className="home-intro">{hero.body}</p>}
      <div className="home-ctas">{hero.buttons.map((button, index) => <Link key={index} href={button.href} className={"home-cta " + (button.variant === "primary" ? "home-cta-primary" : "home-cta-secondary")}>{button.label}<span><HomeIcon /></span></Link>)}</div>
      <ul className="home-highlights">{hero.highlights.map((label, i) => <li key={i}><span><HomeIcon name="check" /></span>{label}</li>)}</ul>
    </div>
    {item && <div className="home-showcase" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="home-service-intro" aria-live={paused ? "polite" : "off"}><span className="home-service-icon"><HomeIcon name={item.icon} /></span><div><h2>{item.title}</h2><p>{item.body}</p></div></div>
      <div className="home-stage" ref={stage}>
        <div className="home-board" role="tabpanel" id="home-service-panel" aria-labelledby={"home-service-tab-" + active} key={active}>
          <DashboardPreview item={item} companyName={data.companyName} />
        </div>
        <div className="home-floating home-service-card" aria-hidden="true"><div className="home-window-dots"><i /><i /><i /></div><div className="home-floating-title"><HomeIcon name="sparkle" /><strong>{item.subtitle}</strong></div>{hero.items.map((service, index) => <div className={"home-mini-service " + (active === index ? "is-active" : "")} key={index}><span><HomeIcon name={service.icon} /></span><p>{service.title}</p><HomeIcon /></div>)}</div>
        <div className="home-floating home-workflow-card" aria-hidden="true"><div className="home-window-dots"><i /><i /><i /></div><div className="home-floating-title"><HomeIcon name={item.icon} /><strong>{item.preview.workflowTitle}</strong></div>{item.preview.workflow.map((step, i) => <div className="home-workflow-step" key={i}><span>{String(i + 1).padStart(2, "0")}</span><p>{step}</p><HomeIcon name="check" /></div>)}</div>
        <div className="home-floating home-assistant-card" aria-hidden="true"><div className="home-window-dots"><i /><i /><i /></div><div className="home-floating-title"><HomeIcon name="sparkle" /><strong>{item.preview.assistantTitle}</strong></div><p className="home-question">{item.preview.assistantQuestion}</p><div className="home-answer"><span><HomeIcon name="sparkle" /></span><p>{item.preview.assistantAnswer}</p></div></div>
      </div>
      <p className="home-preview-caption">{item.preview.caption}</p>
      <div className="home-carousel-controls">
        <div role="tablist" aria-label="Service previews" className="home-service-tabs" onKeyDown={event => {
          const current = Number((event.target as HTMLElement).closest("button")?.dataset.index ?? active);
          const next = event.key === "ArrowRight" ? (current + 1) % count : event.key === "ArrowLeft" ? (current - 1 + count) % count : event.key === "Home" ? 0 : event.key === "End" ? count - 1 : -1;
          if (next >= 0) { event.preventDefault(); choose(next); document.getElementById("home-service-tab-" + next)?.focus(); }
        }}>{hero.items.map((service, i) => <button role="tab" data-index={i} id={"home-service-tab-" + i} aria-selected={active === i} aria-controls="home-service-panel" tabIndex={active === i ? 0 : -1} key={i} type="button" onClick={() => choose(i)} className={active === i ? "is-current" : ""}><HomeIcon name={service.icon} /><span>{service.title}</span><i /></button>)}</div>
        <button type="button" className="home-playback" aria-label={paused || reduced ? "Play service previews" : "Pause service previews"} disabled={reduced} onClick={() => setPaused(!paused)}>{paused || reduced ? "▶" : "Ⅱ"}</button>
      </div>
    </div>}
  </section>;
}