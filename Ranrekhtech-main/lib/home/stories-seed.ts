import type { SectionFields } from "@/lib/admin/page-schemas";
export const initialHomeStats: SectionFields & { order: number } = {
  type: "stats", title: "Progress built on real partnerships.", subtitle: "Verified milestones will be shared here as our story grows.", body: "", image: "", order: 3, visible: false, highlights: ["OUR IMPACT"], buttons: [],
  items: [
    { title: "Projects delivered", subtitle: "?", icon: "code", body: "", image: "", link: "", buttons: [] },
    { title: "Happy clients", subtitle: "?", icon: "people", body: "", image: "", link: "", buttons: [] },
    { title: "Years of experience", subtitle: "?", icon: "check", body: "", image: "", link: "", buttons: [] },
    { title: "Client rating", subtitle: "?", icon: "sparkle", body: "", image: "", link: "", buttons: [] },
  ],
};
export const initialHomeTestimonials: SectionFields & { order: number } = {
  type: "testimonials", mediaMode: "image", title: "Success stories. Shared possibilities.", subtitle: "Behind every project is a business, a team and an ambition. Discover the experiences that shape our work.",
  body: "Your experience could be our next story. Customer testimonials will appear here once they are ready to share.",
  image: "/images/home-about-team.jpg", order: 2, visible: false, highlights: ["TESTIMONIALS", "Read more", "Close", "People working together around a table"], buttons: [], items: [],
};
