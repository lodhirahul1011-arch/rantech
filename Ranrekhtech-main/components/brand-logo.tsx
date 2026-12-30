import { useId } from "react";

/** SVG recreation of the supplied lotus/drop logo; scales without a bitmap background. */
export function BrandLogo({ className = "mx-auto h-auto w-full max-w-xs" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return <svg viewBox="0 0 510 150" role="img" aria-label="RanRek Technologies" className={className}>
    <defs>
      <linearGradient id={id + "leaf"} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#0b1a3a" /><stop offset=".5" stopColor="#1565e0" /><stop offset="1" stopColor="#2fb4f5" />
      </linearGradient>
      <linearGradient id={id + "drop"} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#1565e0" /><stop offset="1" stopColor="#2fb4f5" />
      </linearGradient>
    </defs>
    <path d="M77 7 C68 20 59 32 59 42 A18 18 0 0 0 95 42 C95 32 86 20 77 7Z" fill={`url(#${id}drop)`} />
    <g fill="none" stroke={`url(#${id}leaf)`} strokeWidth="7">
      <path d="M77 127 C75 90 52 61 8 58 C9 88 28 111 77 127Z" />
      <path d="M77 127 C79 90 102 61 146 58 C145 88 126 111 77 127Z" />
      <path d="M77 127 C49 111 24 115 9 129 C34 142 55 134 77 127 C99 120 120 115 141 129 C121 144 99 136 77 127Z" />
    </g>
    <path d="M170 24 V140" stroke="#2fb4f5" strokeWidth="3" />
    <text x="190" y="95" fontFamily="Inter, Segoe UI, Arial, sans-serif" fontSize="69" fontWeight="750" letterSpacing="-3" fill="currentColor">RanRek</text>
    <text x="193" y="127" fontFamily="Segoe UI, Arial, sans-serif" fontSize="17" fontWeight="600" letterSpacing="5.2" fill="#168ad9">TECHNOLOGIES</text>
  </svg>;
}