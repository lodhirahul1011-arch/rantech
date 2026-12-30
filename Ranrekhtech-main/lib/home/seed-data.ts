import type { HomeEditorData, PreviewData } from "./schemas";
const preview = (heading: string, workspace: string, metrics: PreviewData["metrics"], workflow: string[]): PreviewData => ({
  caption: "Illustrative product preview · not client performance data",
  workspace, heading, search: "Search your workspace…", navigation: ["Overview", "Projects", "Customers", "Reports", "Settings"],
  chartTitle: "Your progress, at a glance", chartLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], chartValues: [20, 34, 30, 55, 50, 72, 88],
  metrics, activityTitle: "Everything moving together",
  activities: [{ title: "Project workspace", detail: "Your team, connected", status: "In progress" }, { title: "Customer enquiry", detail: "Ready for a follow-up", status: "New" }, { title: "Weekly overview", detail: "Clarity for the next step", status: "Ready" }],
  workflowTitle: "From idea to impact", workflow,
  assistantTitle: "RanRek assistant", assistantQuestion: "How can I make my business work smarter?",
  assistantAnswer: "Connect your tools, simplify daily work and give your team a clear next step.",
});
export const initialHome: HomeEditorData = {
  revision: 0, settingsRevision: 0, published: true,
  seoTitle: "RanRek Technologies | Technology for your next chapter",
  seoDescription: "Custom software, digital marketing, SEO and global hiring support to help your business move forward.",
  branding: { logo: "/logo.png", favicon: "/favicon.ico", tagline: "Rooted in Values. Driven by Technology." },
  navigation: { visible: true, items: [
    { title: "Home", link: "/" }, { title: "About Us", link: "/#about" }, { title: "Services", link: "/services" },
    { title: "Blogs", link: "/blog" }, { title: "Hiring Support", link: "/hiring" }, { title: "Offers", link: "/offers" }, { title: "Contact Us", link: "/contact" },
  ] },
  ticker: { visible: true, title: "A little more possibility.", button: { label: "Explore offers", href: "/offers", variant: "link" } },
  offers: [],
  hero: {
    title: "Your ambition. Our expertise.", subtitle: "Let’s build your next big thing.",
    body: "Smarter software. Stronger visibility. The right people. We bring technology, marketing and global hiring together to help your business move forward.",
    image: "", order: 0, visible: true,
    highlights: ["Built around your business", "One team. Four capabilities.", "Rooted in long-term partnerships"],
    buttons: [{ label: "Let’s talk about your project", href: "/contact", variant: "primary" }, { label: "Explore our services", href: "/services", variant: "secondary" }],
    items: [
      { title: "IT Services & Software Development", subtitle: "Less busywork. More possibility.", body: "Custom apps, websites, CRM and CMS dashboards that work the way your business does.", image: "", icon: "code", link: "/services", buttons: [],
        preview: preview("Your business, beautifully connected.", "Business workspace", [{ label: "Active projects", value: "12", detail: "One clear workspace" }, { label: "New enquiries", value: "28", detail: "Ready to connect" }, { label: "Tasks completed", value: "84", detail: "Moving work forward" }], ["Discover your needs", "Build around your workflow", "Launch with confidence"]) },
      { title: "Digital Marketing & Lead Generation", subtitle: "Turn attention into opportunity.", body: "Campaigns that connect your business with the people who need it. Clear strategy, compelling content and a stronger path to enquiry.", image: "", icon: "marketing", link: "/services", buttons: [],
        preview: preview("Make every connection count.", "Campaign workspace", [{ label: "Live campaigns", value: "04", detail: "A connected strategy" }, { label: "Enquiries", value: "32", detail: "Conversations to nurture" }, { label: "Content ready", value: "18", detail: "Your next story" }], ["Know your audience", "Create the right message", "Turn interest into enquiry"]) },
      { title: "SEO & Local Business Optimization", subtitle: "Be found. Be chosen.", body: "Help nearby customers discover your business with search-friendly websites, local listings and content that answers their questions.", image: "", icon: "search", link: "/services", buttons: [],
        preview: preview("Put your business on the map.", "Search workspace", [{ label: "Pages optimized", value: "24", detail: "Built for discovery" }, { label: "Local listings", value: "08", detail: "Details kept consistent" }, { label: "Search topics", value: "36", detail: "Questions worth answering" }], ["Understand local searches", "Strengthen your presence", "Keep improving"]) },
      { title: "Global & International Hiring Support", subtitle: "The right people. A world of potential.", body: "Recruitment and staffing support that connects growing teams with talent across locations, roles and borders.", image: "", icon: "people", link: "/hiring", buttons: [],
        preview: preview("Build the team behind your next chapter.", "Talent workspace", [{ label: "Open roles", value: "08", detail: "Your next teammates" }, { label: "Candidates", value: "46", detail: "A connected pipeline" }, { label: "Interviews", value: "12", detail: "Conversations that matter" }], ["Define the right role", "Connect with talent", "Support the next step"]) },
    ],
  },
};