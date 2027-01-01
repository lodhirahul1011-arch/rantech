import type { NextConfig } from "next";
import { execFileSync } from "node:child_process";

function siteVersion() {
  const sha = [process.env.VERCEL_GIT_COMMIT_SHA, process.env.GITHUB_SHA, process.env.COMMIT_REF]
    .find(value => value && /^[a-f0-9]{7,64}$/i.test(value));
  if (sha) return sha.slice(0, 7);
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).slice(0, 7);
  } catch {
    return `build-${Date.now()}`;
  }
}
const production = process.env.NODE_ENV === "production";
const csp = [
  "default-src 'self'", "base-uri 'self'", "object-src 'none'",
  "frame-ancestors 'none'", "form-action 'self'", "frame-src https://www.youtube-nocookie.com",
  "img-src 'self' data: blob:", "font-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'" + (production ? "" : " 'unsafe-eval'"),
  "connect-src 'self' https://api.emailjs.com" + (production ? "" : " ws: wss:"),
].join("; ");
const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_SITE_VERSION: siteVersion() },
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    // Legacy/typo routes -> canonical clean URLs (permanent, SEO-safe).
    return [
      { source: "/career", destination: "/hiring", permanent: true },
      { source: "/careers", destination: "/hiring", permanent: true },
      { source: "/blogs", destination: "/blog", permanent: true },
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/service", destination: "/services", permanent: true },
      { source: "/home", destination: "/", permanent: true },
    ];
  },
  // Include CMS metadata in the initial head for crawlers and link previews.
  htmlLimitedBots: /.*/,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: { root: process.cwd(), rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "Content-Security-Policy", value: csp },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      ...(production ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
    ] }];
  },
};
export default nextConfig;