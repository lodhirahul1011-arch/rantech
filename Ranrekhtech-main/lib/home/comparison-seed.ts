import type { SectionFields } from "@/lib/admin/page-schemas";
import type { Comparison } from "./comparison";
const cell = (text: string, tone: Comparison["rows"][number]["cells"][number]["tone"] = "neutral") => ({ text, tone });
export const initialHomeComparison: SectionFields & { order: number } = {
  type: "comparison", title: "Why businesses choose RanRek Technologies", subtitle: "Your business deserves a clear plan, a connected team and a conversation with the people doing the work. Here is how our approach fits the needs of growing businesses.",
  body: "Rooted in Values. Driven by Technology. Tell us what you want to build, and let us plan your next step together.", image: "", order: 4, visible: true, highlights: [], items: [],
  buttons: [{ label: "Get a free quote", href: "/contact", variant: "primary" }],
  comparison: {
    cornerLabel: "What matters",
    columns: [{ label: "Freelancer", featured: false }, { label: "Agency", featured: false }, { label: "Other companies", featured: false }, { label: "MNC", featured: false }, { label: "RanRek Technologies", featured: true }],
    rows: [
      { label: "Project pricing", cells: [cell("Often lower", "strong"), cell("Varies by scope", "average"), cell("Varies by provider", "average"), cell("Often enterprise-focused", "average"), cell("A clear quote around your scope", "strong")] },
      { label: "Team behind your project", cells: [cell("Usually one specialist", "average"), cell("A project team", "strong"), cell("Depends on the provider"), cell("Larger delivery teams", "strong"), cell("A connected team for your project", "strong")] },
      { label: "Direct communication", cells: [cell("Usually direct", "strong"), cell("May use an account manager", "average"), cell("Depends on the provider"), cell("Often through defined channels", "average"), cell("A conversation around your business", "strong")] },
      { label: "Project planning", cells: [cell("Varies by individual"), cell("Usually process-led", "strong"), cell("Varies by provider"), cell("Formal delivery processes", "strong"), cell("Clear priorities and agreed next steps", "strong")] },
      { label: "Support after launch", cells: [cell("Depends on availability", "average"), cell("Often a separate agreement", "average"), cell("Depends on the contract"), cell("Contract-based support"), cell("Support options agreed with you", "strong")] },
      { label: "Services under one roof", cells: [cell("Often a specialist skill", "average"), cell("Depends on the agency"), cell("Varies by provider"), cell("Broad enterprise capabilities", "strong"), cell("Software, hiring, marketing and SEO", "strong")] },
      { label: "Local small-business needs", cells: [cell("Depends on experience"), cell("Depends on client focus"), cell("Varies by provider"), cell("Often larger-business focused", "average"), cell("Built around shops, clinics, schools and growing teams", "strong")] },
      { label: "Working relationship", cells: [cell("Individual-led"), cell("Agency-led"), cell("Company-led"), cell("Enterprise-led"), cell("Practical, collaborative and rooted in values", "strong")] },
    ],
    legend: [{ tone: "strong", label: "Strength" }, { tone: "average", label: "Depends on scope" }, { tone: "weak", label: "Potential limitation" }, { tone: "neutral", label: "Varies" }],
    note: "A guide to common service models, not a rating of individual providers. Pricing, staffing and support vary by provider and agreement.",
  },
};
