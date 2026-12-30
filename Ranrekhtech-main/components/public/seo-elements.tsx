import Link from "next/link";
import { breadcrumbJsonLd, type BreadcrumbItem } from "@/lib/public/seo";

/** Renders a JSON-LD structured-data block. */
export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here; escape "<" so CMS text can
      // never break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/**
 * Visible, accessible breadcrumbs + matching BreadcrumbList schema.
 * First item should be Home; the last item is the current page.
 */
export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(items)} />
      <nav aria-label="Breadcrumb" className="public-breadcrumbs">
        <ol>
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={item.path + item.name}>
                {isLast ? (
                  <span aria-current="page">{item.name}</span>
                ) : (
                  <Link href={item.path}>{item.name}</Link>
                )}
                {!isLast && <span aria-hidden="true" className="public-breadcrumbs-sep">/</span>}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
