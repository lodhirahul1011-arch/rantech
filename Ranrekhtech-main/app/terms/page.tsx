import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { LegalPage } from "@/components/public/legal-page";
import { pageMetadata } from "@/lib/public/seo";
import "../home.css";

export const instant = false;

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service | RanRek Technologies, Bhopal",
  description: "The terms that apply when you use the RanRek Technologies website and engage our software, marketing, SEO and hiring support services.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PageShell>
      <LegalPage
        eyebrow="Legal"
        title="Terms of Service"
        intro="These terms apply to your use of this website. Project work is governed by the proposal or agreement we agree with you for that project."
        sections={[
          {
            heading: "Our services",
            paragraphs: [
              "RanRek Technologies provides custom software and website development, digital marketing and lead generation, SEO and local business optimisation, and hiring support. The exact scope, timeline and price of any engagement are confirmed in writing before work begins.",
            ],
          },
          {
            heading: "Quotes and proposals",
            paragraphs: [
              "Information on this website is general guidance, not a binding offer. A quote becomes binding only when both sides agree to it in writing. Quotes are based on the scope discussed; changes to scope may change the price or timeline, which we will discuss with you first.",
            ],
          },
          {
            heading: "Your responsibilities",
            paragraphs: [
              "To keep a project moving, we may need content, access, feedback or approvals from you. Delays in providing these can affect agreed timelines. You are responsible for ensuring that materials you give us do not infringe anyone else's rights.",
            ],
          },
          {
            heading: "Intellectual property",
            paragraphs: [
              "Unless agreed otherwise in writing, ownership of project deliverables transfers to you once the agreed fees for those deliverables are paid in full. We may retain rights in our pre-existing tools, libraries and know-how.",
            ],
          },
          {
            heading: "Website content",
            paragraphs: [
              "We work to keep this website accurate and available, but we do not guarantee that it will always be error-free or uninterrupted. Illustrative previews and examples on this site are labelled as such and are not client performance data.",
            ],
          },
          {
            heading: "Liability",
            paragraphs: [
              "Nothing in these terms limits liability that cannot be limited under applicable law. Subject to that, our liability for website use is limited to the extent permitted by law; project liability is addressed in the relevant project agreement.",
            ],
          },
          {
            heading: "Changes to these terms",
            paragraphs: [
              "We may update these terms as our services change. The version published on this page is the one that applies to website use.",
            ],
          },
        ]}
      />
    </PageShell>
  );
}
