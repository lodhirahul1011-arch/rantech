import type { PublicHomeData } from "@/lib/home/store";
import { HomeIcon } from "./home-icon";
export function HomeStats({ section }: { section: NonNullable<PublicHomeData["stats"]> }) {
  return <section className="home-stats" aria-labelledby="home-stats-title"><div className="home-stories-inner">
    <header className="home-stories-heading home-stats-heading">{section.highlights[0] && <p className="home-stories-eyebrow">{section.highlights[0]}</p>}<h2 id="home-stats-title">{section.title}</h2>{section.subtitle && <p>{section.subtitle}</p>}</header>
    {section.items.length > 0 && <dl className="home-stats-strip">{section.items.map((item, i) => <div className="home-stat" key={i}><span className="home-stat-icon"><HomeIcon name={item.icon} /></span><dt>{item.title}</dt><dd>{item.subtitle}</dd></div>)}</dl>}
  </div></section>;
}
