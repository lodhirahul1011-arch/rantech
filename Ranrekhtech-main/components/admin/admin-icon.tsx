import type { AdminIconName } from "@/lib/admin/navigation";
const paths: Record<AdminIconName, string> = {
  dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  pages: "M7 3h8l4 4v14H5V3z M14 3v5h5 M8 12h8 M8 16h6",
  sections: "M3 4h18v5H3z M3 13h8v7H3z M15 13h6v7h-6z",
  services: "M8 7V4h8v3 M3 7h18v14H3z M3 12l9 3 9-3 M12 12v5",
  offers: "M3 4h8l10 10-7 7L3 10z M7 8h.01",
  portfolio: "M3 5h7l2 3h9v12H3z",
  leads: "M3 4h18v16H3z M3 6l9 7 9-7",
  hiring: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 7 M22 21v-2a4 4 0 0 0-3-3.87",
  media: "M3 3h18v18H3z M3 17l6-6 4 4 3-3 5 5 M16 7h.01",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2",
  security: "M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M8 12l3 3 5-6",
};
export function AdminIcon({ name, className = "size-5" }: { name: AdminIconName; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}><path d={paths[name]} /></svg>;
}