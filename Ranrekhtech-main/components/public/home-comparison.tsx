import Link from "next/link";
import type { PublicHomeData } from "@/lib/home/store";
export function HomeComparison({ section }: { section: NonNullable<PublicHomeData["comparison"]> }) {
  const table = section.comparison;
  if (!table) return null;
  return <section className="home-comparison" aria-labelledby="home-comparison-title"><div className="home-comparison-inner">
    <header><h2 id="home-comparison-title">{section.title}</h2>{section.subtitle && <p>{section.subtitle}</p>}</header>
    <div className="home-comparison-cards">{table.columns.map((column, c) => <article className={column.featured ? "is-featured" : ""} key={column.label}><p>{column.featured ? "Recommended" : table.cornerLabel}</p><h3>{column.label}</h3><ul>{table.rows.map(row => <li key={row.label}><span><b>{row.label}</b>{row.cells[c] && <small>{row.cells[c].text}</small>}</span></li>)}</ul></article>)}</div>
    <div className="home-comparison-notes">{table.legend.length > 0 && <ul>{table.legend.map((item, i) => <li key={i}><span className={"home-comparison-dot tone-" + item.tone} aria-hidden="true" />{item.label}</li>)}</ul>}{table.note && <p>{table.note}</p>}</div>
    {(section.body || section.buttons.length > 0) && <div className="home-comparison-cta">{section.body && <p>{section.body}</p>}<div>{section.buttons.map((button, i) => <Link className="home-comparison-button" href={button.href} key={i}>{button.label}<span aria-hidden="true">&#8599;</span></Link>)}</div></div>}
  </div></section>;
}
