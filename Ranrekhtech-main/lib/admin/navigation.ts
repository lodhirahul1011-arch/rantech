export const adminNavigation = [
  { label: "Dashboard", href: "/admin", icon: "dashboard", description: "An overview of your website activity." },
  { label: "Pages", href: "/admin/pages", icon: "pages", description: "Manage your website pages." },
  { label: "Sections", href: "/admin/sections", icon: "sections", description: "Organize and publish website sections." },
  { label: "Services", href: "/admin/services", icon: "services", description: "Manage the services your company offers." },
  { label: "Offers", href: "/admin/offers", icon: "offers", description: "Manage promotions and their availability." },
  { label: "Portfolio", href: "/admin/portfolio", icon: "portfolio", description: "Manage your projects and case studies." },
  { label: "Leads", href: "/admin/leads", icon: "leads", description: "Review enquiries from your website." },
  { label: "Hiring", href: "/admin/hiring", icon: "hiring", description: "Manage hiring posts and opportunities." },
  { label: "Media", href: "/admin/media", icon: "media", description: "Organize your website images and files." },
  { label: "Settings", href: "/admin/settings", icon: "settings", description: "Manage your website preferences." },
  { label: "Users and Security", href: "/admin/users-security", icon: "security", description: "Manage admin access and security preferences." },
] as const;
export type AdminIconName = typeof adminNavigation[number]["icon"];