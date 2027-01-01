"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
export function Work() {
  const [filter, select] = useState("All");
  return (
    <section id="work" className="studio">
      <small>Our work</small>
      <h2>Inside a working project</h2>
      <div className="chips" role="group" aria-label="Filter projects">
        {["All", "Websites", "Content management"].map((tag) => (
          <button
            key={tag}
            aria-pressed={filter === tag}
            onClick={() => select(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
      <article className="feature">
        <div>
          <Image
            src="/ranrek-site.webp"
            alt="RanRek homepage with its service preview and contact navigation"
            width={1440}
            height={900}
            sizes="(max-width:768px) 94vw, 620px"
          />
        </div>
        <div>
          <small>In-house project / Website & CMS</small>
          <h3>RanRek Technologies</h3>
          <p>
            {filter === "Content management"
              ? "Our team needed to update articles and services without editing source files. An authenticated workspace manages published content."
              : "We needed a way for visitors to explore our services and send a detailed project brief. The site connects public pages to an editable content system and a lead database."}
          </p>
          <p>Next.js &middot; TypeScript &middot; MongoDB</p>
          <Link className="action" href="/work/ranrek">
            View Case Study &rarr;
          </Link>
        </div>
      </article>
    </section>
  );
}
