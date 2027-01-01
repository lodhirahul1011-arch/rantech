"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { PublicHomeData } from "@/lib/home/store";
import { slugify } from "@/lib/public/site-utils";
import { HomeIcon } from "./home-icon";
type Blog = NonNullable<PublicHomeData["blogs"]>;
export function HomeBlogs({ section }: { section: Blog }) {
  const [all, setAll] = useState(false);
  const more = useRef<HTMLButtonElement>(null), grid = useRef<HTMLDivElement>(null);
  return <section className="home-blogs home-questions-bg" aria-labelledby="home-blog-title"><div className="home-end-inner"><header className="home-end-heading"><p>{section.highlights[0]}</p><h2 id="home-blog-title">{section.title}</h2><div>{section.subtitle}</div></header>
    <div className="home-blog-grid" id="home-blog-list" ref={grid}>{(all ? section.items : section.items.slice(0, 3)).map((post, i) => <article className="home-blog-card" key={i}>{post.image ? <div className="home-blog-cover"><Image src={post.image} alt={post.title} fill sizes="(max-width: 760px) 90vw, 33vw" unoptimized={post.image.startsWith("/api/media/")} /></div> : <div className="home-blog-cover home-blog-cover-fallback" aria-hidden="true"><HomeIcon name="code" /></div>}<div className="home-blog-card-body"><div className="home-blog-meta">{post.subtitle && <time dateTime={post.subtitle}>{new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(post.subtitle))}</time>}{post.icon && <span>{post.icon}</span>}</div><h3>{post.title}</h3><Link className="home-blog-read" href={`/blog/${slugify(post.title)}`}>{section.highlights[1]} about {post.icon || post.title}<HomeIcon /></Link></div></article>)}</div>
    {section.items.length > 3 && <button ref={more} type="button" className="home-end-more" aria-expanded={all} aria-controls="home-blog-list" onClick={() => { setAll(!all); if (all) { grid.current?.scrollIntoView({ block: "start", behavior: "instant" }); more.current?.focus(); } }}>{all ? section.highlights[3] : section.buttons[0]?.label}</button>}
  </div></section>;
}
