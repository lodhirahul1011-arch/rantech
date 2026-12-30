import { ImageResponse } from "next/og";

/**
 * Social share image (1200x630), generated from code so it always matches
 * the brand. Served at /opengraph-image and referenced by Open Graph /
 * Twitter card tags (see lib/public/seo.ts).
 */
export const alt = "RanRek Technologies — Professional Technology Solutions, Bhopal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px 90px",
          background: "linear-gradient(135deg, #0b1a3a 0%, #0d2a5e 55%, #1565e0 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <svg width="120" height="117" viewBox="0 0 154 150">
            <path d="M77 7 C68 20 59 32 59 42 A18 18 0 0 0 95 42 C95 32 86 20 77 7Z" fill="#2fb4f5" />
            <g fill="none" stroke="#2fb4f5" strokeWidth="7">
              <path d="M77 127 C75 90 52 61 8 58 C9 88 28 111 77 127Z" />
              <path d="M77 127 C79 90 102 61 146 58 C145 88 126 111 77 127Z" />
              <path d="M77 127 C49 111 24 115 9 129 C34 142 55 134 77 127 C99 120 120 115 141 129 C121 144 99 136 77 127Z" />
            </g>
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 88, fontWeight: 800, lineHeight: 1 }}>RanRek</div>
            <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 11, color: "#7fd0fa" }}>TECHNOLOGIES</div>
          </div>
        </div>
        <div style={{ width: 150, height: 7, borderRadius: 4, background: "#2fb4f5", margin: "44px 0 30px" }} />
        <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.15 }}>Professional Technology Solutions</div>
        <div style={{ fontSize: 30, color: "#cfe7fb", marginTop: 22 }}>
          Software • Websites • Digital Marketing • SEO • Hiring
        </div>
        <div style={{ fontSize: 26, color: "#9fcdf3", marginTop: 54 }}>
          Bhopal, Madhya Pradesh • Rooted in Values. Driven by Technology.
        </div>
      </div>
    ),
    size,
  );
}
