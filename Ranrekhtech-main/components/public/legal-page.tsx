import Link from "next/link";
import { Breadcrumbs } from "./seo-elements";

export type LegalSection = { heading: string; paragraphs: string[] };

export function LegalPage({ eyebrow, title, intro, sections }: { eyebrow: string; title: string; intro: string; sections: LegalSection[] }) {
  const path = title.toLowerCase().includes("privacy") ? "/privacy" : "/terms";
  return (
    <>
    <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: title, path }]} />
    <main className="public-page">
      <section className="public-page-hero">
        <p className="public-page-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="public-page-intro">{intro}</p>
      </section>
      <section className="public-page-section public-legal">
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
