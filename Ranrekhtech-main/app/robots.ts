import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { absoluteUrl, isIndexableDeployment, siteUrl } from "@/lib/public/seo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Evaluate per-deployment (preview vs production), not at build time.
  await connection();
  // Preview/development deployments must never be indexed: they would
  // compete with the production site and expose unfinished pages.
  if (!isIndexableDeployment()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteUrl(),
  };
}
