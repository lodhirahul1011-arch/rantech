import type { SectionFields } from "@/lib/admin/page-schemas";
import { initialHome } from "./seed-data";
const features = [["Custom software", "Websites & dashboards", "CRM & CMS"], ["Digital campaigns", "Lead generation", "Content strategy"], ["Local search", "Business listings", "Website SEO"], ["Recruitment", "Staffing support", "International hiring"]];
export const initialHomeServices: SectionFields & { order: number } = {
  type: "service-showcase", title: "Everything you need to", subtitle: "Build. Reach. Grow.",
  body: "Explore four connected services designed to simplify your work, strengthen your presence and bring the right people into your business.",
  image: "", visible: true, order: 2, highlights: ["EXPLORE OUR SERVICES"], buttons: [],
  items: initialHome.hero.items.map((item, index) => ({ ...structuredClone(item), buttons: [{ label: "Explore this service", href: item.link, variant: "primary" as const }, { label: "Discuss your project", href: "/contact", variant: "secondary" as const }], preview: { ...structuredClone(item.preview), workflow: features[index], caption: "Illustrative " + item.preview.workspace.toLowerCase() + " preview" } })),
};
