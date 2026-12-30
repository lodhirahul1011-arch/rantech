import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/public/page-shell";
import { pageMetadata } from "@/lib/public/seo";
import "./home.css";

export const instant = false;

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Page Not Found | RanRek Technologies, Bhopal",
    description: "The page you are looking for does not exist or has moved. Explore our services or contact the RanRek Technologies team in Bhopal.",
    path: "/404",
  }),
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <PageShell>
      <main className="public-page">
        <section className="public-page-hero">
          <p className="public-page-eyebrow">404 — Page not found</p>
          <h1>This page took a wrong turn.</h1>
          <p className="public-page-intro">
            The page you are looking for does not exist or may have moved.
            Here are some useful places to go instead.
          </p>
          <div className="public-page-actions">
            <Link className="home-cta home-cta-primary" href="/">Go to homepage <span>→</span></Link>
            <Link className="home-cta" href="/services">Explore our services</Link>
            <Link className="home-cta" href="/contact">Contact us</Link>
          </div>
        </section>
      </main>
    </PageShell>
  );
}
