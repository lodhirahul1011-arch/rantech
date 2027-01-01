import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { JsonLd } from "@/components/public/seo-elements";
import {
  DEFAULT_DESCRIPTION,
  SITE_NAME,
  organizationJsonLd,
  pageMetadata,
  websiteJsonLd,
} from "@/lib/public/seo";
import "./globals.css";
import "./home-end.css";
import "./studio.css";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "RanRek Technologies | Software, Websites, Marketing, SEO & Hiring in Bhopal",
    description: DEFAULT_DESCRIPTION,
    path: "/",
  }),
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  keywords: [
    "website development company in Bhopal",
    "software development company Bhopal",
    "IT company in Bhopal",
    "digital marketing Bhopal",
    "SEO services Bhopal",
    "hiring support India",
    "RanRek Technologies",
  ],
  category: "technology",
  // Phase 2: set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION once Search Console
  // is set up on the custom domain; no code change needed then.
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1a3a" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
