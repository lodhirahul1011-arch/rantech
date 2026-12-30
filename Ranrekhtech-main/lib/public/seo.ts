import type { Metadata } from "next";

/**
 * Central SEO helpers (Phase 1 – technical SEO).
 *
 * Canonical/OG URLs are driven by NEXT_PUBLIC_SITE_URL so that when the
 * custom domain is connected (Phase 2) only that env var needs to change —
 * no code changes. Until then we fall back to Vercel's production URL,
 * then to the current public deployment URL.
 */
const FALLBACK_SITE_URL =
  "https://rantech-on6d2ifcx-rahul-lodhis-projects-0055d5d9.vercel.app";

export const SITE_NAME = "RanRek Technologies";
export const SITE_TAGLINE = "Rooted in Values. Driven by Technology.";
export const DEFAULT_DESCRIPTION =
  "RanRek Technologies helps growing businesses in Bhopal and across India with custom software, website development, digital marketing, SEO and hiring support.";
export const OG_IMAGE = "/opengraph-image";

export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      const url = new URL(configured);
      // A localhost value is only meaningful in local development; in a
      // production build it would poison canonicals, so ignore it there.
      if (process.env.NODE_ENV === "production" && /^(localhost|127\.0\.0\.1)$/.test(url.hostname)) {
        // fall through to the Vercel/fallback URL
      } else {
        return url.origin;
      }
    } catch {
      // invalid env value: fall through
    }
  }
  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProduction) return `https://${vercelProduction.replace(/^https?:\/\//, "")}`;
  return FALLBACK_SITE_URL;
}

/**
 * Only the production deployment may be indexed. Preview/development
 * deployments (VERCEL_ENV=preview|development, or a non-production build)
 * get noindex + a disallow-all robots.txt so preview URLs never compete
 * with the real site in search results.
 */
export function isIndexableDeployment(): boolean {
  const vercelEnv = process.env.VERCEL_ENV;
  if (vercelEnv) return vercelEnv === "production";
  return process.env.NODE_ENV === "production";
}

export function absoluteUrl(path = "/"): string {
  return new URL(path, siteUrl()).toString();
}

type PageSeo = {
  title: string;
  description: string;
  /** Root-relative canonical path, e.g. "/services". */
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
};

/** Full per-page metadata: canonical, Open Graph, Twitter card, robots. */
export function pageMetadata({ title, description, path, image, type = "website", publishedTime }: PageSeo): Metadata {
  const indexable = isIndexableDeployment();
  const imageUrl = absoluteUrl(image || OG_IMAGE);
  return {
    metadataBase: new URL(siteUrl()),
    title,
    description,
    alternates: { canonical: absoluteUrl(path) },
    robots: indexable
      ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } }
      : { index: false, follow: false },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_IN",
      title,
      description,
      url: absoluteUrl(path),
      images: [{ url: imageUrl, width: 1200, height: 630, alt: `${SITE_NAME} — Professional Technology Solutions, Bhopal` }],
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

/* ------------------------------------------------------------------ */
/* Structured data (JSON-LD). Only facts already public on the site.  */
/* ------------------------------------------------------------------ */

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl()}/#organization`,
    name: SITE_NAME,
    slogan: SITE_TAGLINE,
    description: DEFAULT_DESCRIPTION,
    url: siteUrl(),
    logo: absoluteUrl("/icon.svg"),
    image: absoluteUrl(OG_IMAGE),
    email: "info.ranrekhtech@gmail.com",
    telephone: "+91-79742-66346",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Krishak Nagar, Karond",
      addressLocality: "Bhopal",
      addressRegion: "Madhya Pradesh",
      postalCode: "462038",
      addressCountry: "IN",
    },
    areaServed: [
      { "@type": "City", name: "Bhopal" },
      { "@type": "Country", name: "India" },
    ],
    knowsAbout: [
      "Custom software development",
      "Website development",
      "Digital marketing and lead generation",
      "SEO and local business optimisation",
      "Hiring and recruitment support",
    ],
    // Only profiles already linked from the site footer.
    sameAs: [
      "https://www.instagram.com/lodhi2449",
      "https://x.com/RanRekTechnolo",
    ],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl()}/#website`,
    name: SITE_NAME,
    url: siteUrl(),
    inLanguage: "en-IN",
    publisher: { "@id": `${siteUrl()}/#organization` },
  };
}

export type BreadcrumbItem = { name: string; path: string };

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(items: { title: string; body: string }[]) {
  const questions = items.filter(item => item.title?.trim() && item.body?.trim());
  if (!questions.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(item => ({
      "@type": "Question",
      name: item.title.trim(),
      acceptedAnswer: { "@type": "Answer", text: item.body.trim() },
    })),
  };
}

export function articleJsonLd(post: { title: string; description: string; path: string; image?: string; datePublished?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    url: absoluteUrl(post.path),
    mainEntityOfPage: absoluteUrl(post.path),
    image: absoluteUrl(post.image || OG_IMAGE),
    inLanguage: "en-IN",
    ...(post.datePublished ? { datePublished: post.datePublished } : {}),
    author: { "@id": `${siteUrl()}/#organization` },
    publisher: { "@id": `${siteUrl()}/#organization` },
  };
}
