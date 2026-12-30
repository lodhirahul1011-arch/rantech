import { ImageResponse } from "next/og";

/** Apple touch icon (180x180), generated from the brand lotus mark. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b1a3a",
        }}
      >
        <svg width="132" height="129" viewBox="0 0 154 150">
          <path d="M77 7 C68 20 59 32 59 42 A18 18 0 0 0 95 42 C95 32 86 20 77 7Z" fill="#2fb4f5" />
          <g fill="none" stroke="#2fb4f5" strokeWidth="7">
            <path d="M77 127 C75 90 52 61 8 58 C9 88 28 111 77 127Z" />
            <path d="M77 127 C79 90 102 61 146 58 C145 88 126 111 77 127Z" />
            <path d="M77 127 C49 111 24 115 9 129 C34 142 55 134 77 127 C99 120 120 115 141 129 C121 144 99 136 77 127Z" />
          </g>
        </svg>
      </div>
    ),
    size,
  );
}
