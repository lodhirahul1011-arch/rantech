import type { NextConfig } from "next";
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