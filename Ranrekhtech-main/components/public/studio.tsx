import type { PublicHomeData } from "@/lib/home/store";
import Link from "next/link";
import { Code2, Layers, LifeBuoy } from "lucide-react";
import { packages, quote } from "@/lib/public/packages";
const steps = [
  [
    "Discovery and consultation",
    "Tell us which business problem matters most and who experiences it.",
  ],
  [
    "Requirement analysis",
    "Map workflows, dependencies and what will count as acceptance.",
  ],
  [
    "Strategy and UI/UX design",
    "Review a prototype before committing to the full build.",
  ],
  ["Development", "Review working features in agreed milestones."],
  [
    "Testing and quality assurance",
    "Check key journeys, devices and edge cases together.",
  ],
  [
    "Launch and deployment",
    "Confirm access, backups and a rollback plan before release.",
  ],
  [
    "Maintenance and support",
    "Agree ownership, coverage and how to report an issue.",
  ],
];
export function Process() {
  return (
    <section className="studio">
      <small>How we work</small>
      <h2>From first conversation to handover</h2>
      <ol className="timeline">
        {steps.map(([title, body]) => (
          <li key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
export function Benefits({
  section,
}: {
  section: NonNullable<PublicHomeData["comparison"]>;
}) {
  return (
    <section className="studio benefits">
      <small>Working with RanRek</small>
      <h2>{section.title}</h2>
      <div className="tiles">
        {[
          {
            Icon: Layers,
            title: "A defined scope",
            body: "Check deliverables, exclusions and payment milestones before the project starts.",
          },
          {
            Icon: Code2,
            title: "Working software",
            body: "Explore our Next.js, TypeScript and MongoDB implementation in the in-house case study.",
          },
          {
            Icon: LifeBuoy,
            title: "A handover plan",
            body: "Agree who manages hosting, updates and fixes after launch. Ongoing support depends on your agreement.",
          },
        ].map(({ Icon, title, body }) => (
          <article key={title}>
            <Icon aria-hidden />
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
      {section.comparison && (
        <details className="terms">
          <summary>
            More about{" "}
            {section.comparison.columns.find((c) => c.featured)?.label}
          </summary>
          {section.comparison.rows.map((row, index) => (
            <p key={index}>
              <strong>{row.label}</strong> &middot;{" "}
              {
                row.cells[
                  section.comparison!.columns.findIndex((c) => c.featured)
                ]?.text
              }
            </p>
          ))}
          <p>{section.comparison.note}</p>
        </details>
      )}
      <Link className="action" href={section.buttons[0]?.href || "/contact"}>
        {section.buttons[0]?.label || "Get a Free Quote"} &rarr;
      </Link>
    </section>
  );
}
export function Packages() {
  return (
    <section className="studio" id="packages">
      <small>Services & pricing</small>
      <h2>Choose a starting point</h2>
      <p>
        Explore a possible scope. Your quote confirms deliverables, dates and
        support.
      </p>
      <div className="tiles">
        {packages.map(
          ([slug, service, title, body, features, delivery, support]) => (
            <article key={slug}>
              <h3>
                <Link href={"/services/" + slug}>{title} &rarr;</Link>
              </h3>
              <p>{body}</p>
              <details>
                <summary>Scope and terms</summary>
                <p>{features}.</p>
                <p>{delivery}</p>
                <p>{support}</p>
              </details>
              <Link className="action" href={quote(service)}>
                Request a Quote &rarr;
              </Link>
            </article>
          ),
        )}
      </div>
    </section>
  );
}
