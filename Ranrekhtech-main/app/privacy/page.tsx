import type { Metadata } from "next";
import { PageShell } from "@/components/public/page-shell";
import { LegalPage } from "@/components/public/legal-page";
import { pageMetadata } from "@/lib/public/seo";
import "../home.css";

export const instant = false;

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy | RanRek Technologies, Bhopal",
  description: "How RanRek Technologies collects, uses and protects the information you share through our website and contact form.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <PageShell>
      <LegalPage
        eyebrow="Legal"
        title="Privacy Policy"
        intro="This policy explains what information RanRek Technologies collects through this website, why we collect it, and the choices you have."
        sections={[
          {
            heading: "Information we collect",
            paragraphs: [
              "When you submit our contact form, we collect the details you provide: your name, email address, optional phone number, the service you are interested in, an optional budget range, your preferred contact method, and your message.",
              "Like most websites, our hosting provider may record basic technical information such as your browser type and the pages you visit, for security and reliability.",
            ],
          },
          {
            heading: "How we use your information",
            paragraphs: [
              "We use enquiry details only to respond to you, prepare a proposal, and communicate about a possible or ongoing project. We do not sell your personal information, and we do not use it for unrelated marketing without your consent.",
            ],
          },
          {
            heading: "Service providers",
            paragraphs: [
              "Enquiries are delivered to our team by email and stored in our records system. These providers process your information only to provide their service to us.",
            ],
          },
          {
            heading: "How long we keep it",
            paragraphs: [
              "We keep enquiry records for as long as needed to respond and to maintain a record of our business communications, after which they are deleted or anonymised.",
            ],
          },
          {
            heading: "Your choices",
            paragraphs: [
              "You can ask us to access, correct or delete the personal information you have shared with us by contacting us through the contact page. We will respond within a reasonable time.",
            ],
          },
          {
            heading: "Changes to this policy",
            paragraphs: [
              "We may update this policy as our services change. The version published on this page is the one that applies.",
            ],
          },
        ]}
      />
    </PageShell>
  );
}
