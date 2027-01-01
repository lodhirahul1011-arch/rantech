import Link from "next/link";
import { Breadcrumbs } from "./seo-elements";

export type LegalSection = { heading: string; paragraphs: string[] };

export function LegalPage({ eyebrow, title, intro, sections }: { eyebrow: string; title: string; intro: string; sections: LegalSection[] }) {
  const path = title.toLowerCase().includes("privacy") ? "/privacy" : "/terms";
  const compact = path === "/privacy";
  return (
    <>
    {!compact && <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: title, path }]} />}
    <main className={compact ? "privacy-overview" : "public-page"}>
      <section className={compact ? "privacy-heading" : "public-page-hero"}>
        {!compact && <p className="public-page-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        <p className={compact ? undefined : "public-page-intro"}>{intro}</p>
      </section>
      <section className={compact ? "privacy-sections" : "public-page-section public-legal"}>
        {sections.map(section => (
          <div key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
        ))}
        <p>Questions about this page? <Link href="/contact">Contact our team</Link>.</p>
      </section>
    </main>
    </>
  );
}
