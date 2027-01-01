import Link from "next/link";
import Image from "next/image";
import { PageShell } from "@/components/public/page-shell";
import { pageMetadata } from "@/lib/public/seo";
import { quote } from "@/lib/public/packages";
import "../../home.css";
export const instant = false;
export const metadata = pageMetadata({
  path: "/work/ranrek",
  title: "RanRek website and CMS case study | RanRek Technologies",
  description:
    "Inside our own agency website, from editing services to storing project enquiries in MongoDB.",
  image: "/ranrek-site.webp",
});
export default function CaseStudy() {
  return (
    <PageShell>
      <main className="studio story">
        <small>In-house case study / Website & CMS</small>
        <h1>RanRek Technologies</h1>
        <Image
          src="/ranrek-site.webp"
          width={1440}
          height={900}
          alt="Earlier RanRek homepage with service cards"
          sizes="(max-width:900px) 92vw, 850px"
        />
        <h2>The brief</h2>
        <p>
          Our team needed to publish service information and articles without a
          developer editing each page. Visitors needed a clear way to describe a
          project.
        </p>
        <h2>How it works</h2>
        <p>
          Editors manage published sections through a protected admin workspace.
          Next.js renders those sections on the public site. Service links carry
          a selection to the enquiry form, where visitors can include a timeline
          and budget.
        </p>
        <h2>Implementation</h2>
        <p>
          TypeScript defines the fields shared by the website and its content
          tools. The leads API validates submissions and stores accepted
          enquiries in MongoDB.
        </p>
        <Link href="/">Explore the live website &rarr;</Link>
        <br />
        <Link className="action" href={quote("Website Development")}>
          Discuss a similar project &rarr;
        </Link>
      </main>
    </PageShell>
  );
}
