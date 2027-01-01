import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ranrekhtech.com";
  return ["", "about", "services", "portfolio", "blog", "hiring", "offers", "industries", "contact"].map(slug => ({
    url: `${baseUrl}/${slug}`,
    changeFrequency: slug === "" ? "weekly" : "monthly",
    priority: slug === "" ? 1 : 0.7,
  }));
}
