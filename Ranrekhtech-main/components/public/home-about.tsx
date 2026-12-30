import Image from "next/image";
import type { PublicHomeData } from "@/lib/home/store";
export function HomeAbout({ section }: { section: NonNullable<PublicHomeData["about"]> }) {
  const [intro, journey, badge] = section.items;
  return <section id="about" className="home-about" aria-labelledby="home-about-title">
    <div className="home-about-inner">
      <header className="home-about-heading">
        {intro?.title && <p className="home-about-eyebrow">{intro.title}</p>}
        <h2 id="home-about-title">{section.title}</h2>
        {section.subtitle && <p className="home-about-intro">{section.subtitle}</p>}
      </header>
      <div className={"home-about-grid" + (!section.image ? " home-about-text-only" : "")}>
        {section.image && <figure className="home-about-visual">
          <Image src={section.image} alt={intro?.body || "RanRek Technologies team collaborating in Bhopal"} fill sizes="(max-width: 760px) 92vw, 46vw" unoptimized={section.image.startsWith("/api/media/")} />
          {(badge?.title || badge?.subtitle) && <figcaption className="home-about-badge"><span>{badge.title}</span><strong>{badge.subtitle}</strong></figcaption>}
        </figure>}
        <div className="home-about-copy"><div className="home-about-paragraphs">{section.body.split(/\n\s*\n/).filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}</div>
          {(journey?.title || journey?.body) && <div className="home-about-journey">{journey.title && <h3>{journey.title}</h3>}{journey.body && <p>{journey.body}</p>}</div>}
        </div>
      </div>
    </div>
  </section>;
}
