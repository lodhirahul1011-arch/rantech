import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/public/page-shell";
import { packages, quote } from "@/lib/public/packages";
import { pageMetadata } from "@/lib/public/seo";
import "../../home.css";
export const instant = false;
type Props = { params: Promise<{ service: string }> };
async function find({ params }: Props) {
  const { service } = await params;
  return packages.find((p) => p[0] === service) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const [slug, , title, body, features] = await find(props);
  return pageMetadata({
    path: "/services/" + slug,
    title: title + " | RanRek Technologies",
    description: body + " " + features + ".",
  });
}
export default async function Service(props: Props) {
  const [, service, title, body, features, delivery, support] =
    await find(props);
  return (
    <PageShell>
      <main className="studio story">
        <Link href="/services">&larr; All services</Link>
        <h1>{title}</h1>
        <p>{body}</p>
        <h2>Proposed scope</h2>
        <p>{features}.</p>
        <h2>Delivery milestones</h2>
        <p>{delivery}</p>
        <h2>Support after launch</h2>
        <p>{support}</p>
        <Link className="action" href={quote(service)}>
          Get a Free Quote &rarr;
        </Link>
      </main>
    </PageShell>
  );
}
