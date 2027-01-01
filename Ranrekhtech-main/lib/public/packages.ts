export const packages = [
  [
    "business-website",
    "Website Development",
    "Business website",
    "Turn service pages into a clear path to an enquiry.",
    "Page designs, responsive development, contact form and search metadata",
    "Review the page map and copy before design, then test on mobile before launch.",
    "Agree hosting, backups and content updates before handover.",
  ],
  [
    "ecommerce",
    "E-commerce Development",
    "E-commerce website",
    "Take customers from a product search to a completed order.",
    "Catalogue, product pages, checkout integration and order tracking",
    "Plan around catalogue readiness and payment provider approval. Test orders precede launch.",
    "Define who handles payment issues and catalogue updates.",
  ],
  [
    "software",
    "Custom Software Development",
    "Custom software",
    "Replace a manual workflow with a shared workspace.",
    "Process mapping, role-based access, dashboards and integrations",
    "Validate one workflow first. Schedule remaining modules after a working prototype.",
    "Set a bug reporting process and a separate scope for new features.",
  ],
  [
    "mobile",
    "Mobile App Development",
    "Mobile application",
    "Design a mobile workflow for customers or field teams.",
    "Screen designs, API integration, device testing and release preparation",
    "Agree target devices and beta testing milestones. Store review can affect launch.",
    "Plan for OS updates and crash monitoring.",
  ],
  [
    "growth",
    "Digital marketing & lead generation",
    "SEO and digital marketing",
    "Help customers find your business and measure enquiries.",
    "Search audit, landing pages, campaign planning and conversion tracking",
    "Review the audit first and agree a reporting cycle before campaigns begin.",
    "Confirm reporting frequency and ad spend separately.",
  ],
  [
    "enterprise",
    "Enterprise Solutions",
    "Enterprise solutions",
    "Connect teams that use separate business systems.",
    "Access controls, data migration planning, integrations and acceptance testing",
    "Map dependencies with your IT team before scheduling a phased rollout.",
    "Agree escalation routes, coverage hours and maintenance windows in writing.",
  ],
] as const;
export const services: string[] = [
  ...packages.map((p) => p[1]),
  "UI/UX Design",
  "Maintenance & Optimization",
  "SEO & local business optimisation",
  "Hiring support",
  "Something else",
];
export function topic(text: string) {
  if (/hir|recruit|staff/i.test(text)) return "Hiring support";
  if (/seo|search|local/i.test(text))
    return "SEO & local business optimisation";
  if (/market|campaign|lead/i.test(text)) return packages[4][1];
  if (/software|crm|erp/i.test(text)) return packages[2][1];
  return packages[0][1];
}
export const quote = (service: string) =>
  "/contact?service=" + encodeURIComponent(service) + "#enquiry";

export function expandedFaq<T extends { title: string; body: string }>(
  items: T[],
) {
  const extra = [
    [
      "How are payments scheduled?",
      "Confirm the deposit, milestone amounts and due dates in your written quote before work begins.",
    ],
    [
      "Who manages hosting and the domain?",
      "We can discuss your existing provider or include hosting setup in the quote. Confirm account ownership and renewal costs before launch.",
    ],
    [
      "What maintenance and support are included?",
      "The proposal specifies what fixes are covered, the support period and how to request changes. Ask for ongoing maintenance if you need regular updates.",
    ],
  ];
  return [
    ...items,
    ...extra
      .filter(([title]) => !items.some((i) => i.title === title))
      .map(([title, body]) => ({ ...items[0], title, body })),
  ];
}
