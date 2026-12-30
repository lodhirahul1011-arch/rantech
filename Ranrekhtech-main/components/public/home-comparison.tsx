import Link from "next/link";
import type { PublicHomeData } from "@/lib/home/store";
export function HomeComparison({ section }: { section: NonNullable<PublicHomeData["comparison"]> }) {
  const table = section.comparison;
  if (!table) return null;
  // Rendered without strength/limitation scoring dots: a self-scored table
  // reads as biased, so the comparison stays descriptive.
  return <section className="home-comparison" aria-labelledby="home-comparison-title"><div className="home-comparison-inner">
    <header><h2 id="home-comparison-title">{section.title}</h2>{section.subtitle && <p>{section.subtitle}</p>}</header>
    <div className="home-comparison-scroll" role="region" aria-labelledby="home-comparison-title" tabIndex={0}>
      <table><caption className="sr-only">{section.title}</caption><thead><tr><th scope="col">{table.cornerLabel}</th>{table.columns.map((column, i) => <th key={i} scope="col" className={column.featured ? "is-featured" : ""}>{column.label}</th>)}</tr></thead>
        <tbody>{table.rows.map((row, r) => <tr key={r}><th scope="row">{row.label}</th>{row.cells.map((cell, c) => <td key={c} className={table.columns[c]?.featured ? "is-featured" : ""}><span>{cell.text}</span></td>)}</tr>)}</tbody>
      </table>
    </div>
    <div className="home-comparison-notes">{table.note && <p>{table.note}</p>}</div>
    {(section.body || section.buttons.length > 0) && <div className="home-comparison-cta">{section.body && <p>{section.body}</p>}<div>{section.buttons.map((button, i) => <Link className="home-comparison-button" href={button.href} key={i}>{button.label}<span aria-hidden="true">&#8599;</span></Link>)}</div></div>}
  </div></section>;
}
