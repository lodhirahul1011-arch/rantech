export const homeSectionLabels: Record<string, string> = {
  hero: "Hero", about: "About Us", "service-showcase": "Services showcase", "service-features": "Service features",
  testimonials: "Testimonials", stats: "Stats", comparison: "Why RanRek", "blog-preview": "Blogs", faq: "FAQs", footer: "Footer",
};
const defaults = Object.keys(homeSectionLabels);
export function orderHomeSections<T extends { id: string; type: string; order?: number }>(sections: T[], savedIds: string[] = []): T[] {
  const ranks = new Map(savedIds.map((id, i) => [id, i]));
  const rank = (s: T) => ranks.get(s.id) ?? savedIds.length + (defaults.includes(s.type) ? defaults.indexOf(s.type) : defaults.length);
  return [...sections].sort((a, b) => rank(a) - rank(b) || (a.order ?? 0) - (b.order ?? 0) || a.id.localeCompare(b.id));
}
