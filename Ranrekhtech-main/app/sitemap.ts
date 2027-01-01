import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { loadPublicHome } from "@/lib/home/store";
import { slugify } from "@/lib/public/site-utils";
import { packages } from "@/lib/public/packages";
import { absoluteUrl } from "@/lib/public/seo";


const STATIC_ROUTES: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
  ...packages.map(([slug])=>({path:"/services/"+slug,changeFrequency:"monthly" as const,priority:0.8})),
  {path:"/work/ranrek",changeFrequency:"monthly",priority:0.8},
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/services", changeFrequency: "monthly", priority: 0.9 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.9 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
  { path: "/hiring", changeFrequency: "monthly", priority: 0.8 },
  { path: "/offers", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const now = new Date();
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map(route => ({
    url: absoluteUrl(route.path),
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  // Blog article URLs come from the CMS. If the database is unavailable
  // (e.g. local build without MONGODB_URI) the sitemap must still render
  // with the static routes instead of failing.
  try {
    const home = await loadPublicHome();
    for (const post of home?.blogs?.items ?? []) {
      const slug = slugify(post.title);
      if (!slug) continue;
      const published = post.subtitle ? new Date(post.subtitle) : null;
      entries.push({
        url: absoluteUrl(`/blog/${slug}`),
        lastModified: published && !Number.isNaN(published.getTime()) ? published : now,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  } catch {
    // Static routes above are still a valid sitemap.
  }

  return entries;
}
