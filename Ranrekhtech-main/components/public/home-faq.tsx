"use client";
import { useRef, useState } from "react";
import type { PublicHomeData } from "@/lib/home/store";
import Link from "next/link";
export function HomeFaq({ section }: { section: NonNullable<PublicHomeData["faq"]> }) {
  const [all, setAll] = useState(false); const list = useRef<HTMLDivElement>(null);
  return <section className="home-faq home-questions-bg" aria-labelledby="home-faq-title"><div className="home-end-inner"><header className="home-end-heading"><p>{section.highlights[0]}</p><h2 id="home-faq-title">{section.title}</h2><div>{section.subtitle}</div></header><div className="home-faq-list" id="home-faq-list" ref={list}>{(all ? section.items : section.items.slice(0, 5)).map((item, i) => <details name="home-faq" key={i} open={i === 0}><summary>{item.title}<span aria-hidden="true" /></summary><div>{item.body}</div></details>)}</div>{section.items.length > 5 && <button type="button" className="home-end-more" aria-expanded={all} aria-controls="home-faq-list" onClick={() => { setAll(!all); if (all) list.current?.scrollIntoView({ block: "start", behavior: "instant" }); }}>{all ? section.highlights[1] : section.buttons[0]?.label}</button>}<div className="faq-consultation"><p>Have a requirement that is not answered here?</p><Link href="/contact" className="premium-button">Book a Consultation <span aria-hidden="true">→</span></Link></div></div></section>;
}
