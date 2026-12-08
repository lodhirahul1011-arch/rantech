import type { SectionFields } from "@/lib/admin/page-schemas";
export const initialHomeAbout: SectionFields & { order: number } = {
  type: "about", title: "Rooted in values. Built for your growth.",
  subtitle: "We bring software, digital marketing, search visibility and global hiring together to help ambitious businesses take their next step.",
  body: "At RanRek Technologies, we start by understanding your business: the way your team works, the customers you want to reach and the challenges holding you back. Then we connect the right technology, strategy and people around your goals.\n\nFrom a shop taking its first steps online to a growing team building custom software, our approach is practical, collaborative and focused on what your business needs next.",
  image: "/images/home-about-team.jpg", order: 1, visible: true, highlights: [], buttons: [],
  items: [
    { title: "ABOUT US", subtitle: "", body: "A team collaborating around a laptop in a shared workspace", image: "", icon: "", link: "", buttons: [] },
    { title: "Our approach", subtitle: "", body: "Listen first. Build with purpose. Keep moving forward. We turn your ideas into clear priorities, create solutions around your workflow and support you as your business evolves. One connected team, from the first conversation to your next chapter.", image: "", icon: "", link: "", buttons: [] },
    { title: "Connected capabilities", subtitle: "4", body: "", image: "", icon: "", link: "", buttons: [] },
  ],
};
