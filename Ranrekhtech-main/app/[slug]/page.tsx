import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { loadPublicHome, type PublicHomeData } from "@/lib/home/store";
import { loadPublicHiringPosts, loadPublicPage } from "@/lib/home/public-page-store";
import { SiteHeader } from "@/components/public/site-header";
import { DetailFooter, DetailPage } from "@/components/public/detail-pages";
import { FloatingWhatsApp, ScrollProgress } from "@/components/public/premium-sections";
import "../home.css";

export const instant = false;

const fallbacks: Record<string, { title: string; description: string; eyebrow: string; highlights: string[] }> = {
  about: {
    title: "About RanRek",
    description: "A connected team for software, digital growth, SEO and global hiring. Practical solutions, clear conversations and a focus on long-term partnerships.",
    eyebrow: "About Us",
    highlights: ["Built around your business", "One connected team", "Focused on lasting value"],
  },
  services: {
    title: "Services for your next chapter",
    description: "From custom software and mobile apps to marketing, search optimization and international hiring, we bring the right expertise together.",
    eyebrow: "Our Services",
    highlights: ["Website development", "Digital marketing", "SEO and local search", "Global hiring"],
  },
  blog: {
    title: "Ideas, insights and practical guides",
    description: "Explore technology, marketing and business growth topics from the RanRek team.",
    eyebrow: "Blogs",
    highlights: ["Technology", "Digital growth", "SEO", "Hiring"],
  },
  hiring: {
    title: "Build your team across borders",
    description: "Discover career opportunities and get support hiring the right talent for your growing team.",
    eyebrow: "Career",
    highlights: ["Open opportunities", "International hiring", "Clear recruitment support"],
  },
  offers: {
    title: "Current offers",
    description: "Explore practical packages and active promotions designed to move your business forward.",
    eyebrow: "Offers",
    highlights: ["Transparent offers", "Flexible packages", "Built for real needs"],
  },
  contact: {
    title: "Let’s build what comes next",
    description: "Tell us about your idea, challenge or hiring need. Our team will help you map the next step.",
    eyebrow: "Contact Us",
    highlights: ["Email", "Phone", "WhatsApp"],
  },
  portfolio: {
    title: "Selected work",
    description: "Explore digital experiences shaped around usability, performance and business goals.",
    eyebrow: "Portfolio",
    highlights: ["Websites", "Mobile apps", "UI and UX", "E-commerce"],
  },
  industries: {
    title: "Solutions for every industry",
    description: "Technology and growth support tailored to the needs of your market.",
    eyebrow: "Industries",
    highlights: ["Startups", "SMBs", "Retail", "Professional services"],
  },
};

export function generateStaticParams() {
  return Object.keys(fallbacks).map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  if (!fallbacks[slug]) return {};
  const page = await loadPublicPage(slug);
  const fallback = fallbacks[slug];
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ranrekhtech.com";
  return {
    title: page?.seoTitle || fallback.title,
    description: page?.seoDescription || fallback.description,
    alternates: { canonical: `${baseUrl}/${slug}` },
    openGraph: { title: page?.seoTitle || fallback.title, description: page?.seoDescription || fallback.description, url: `${baseUrl}/${slug}`, type: "website" },
  };
}

export default async function PublicPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const fallback = fallbacks[slug];
  if (!fallback) notFound();

  const [home, page, hiringPosts] = await Promise.all([loadPublicHome(), loadPublicPage(slug), slug === "hiring" ? loadPublicHiringPosts() : Promise.resolve([])]);
  const headerData: Pick<PublicHomeData, "companyName" | "logo" | "ticker" | "offers" | "navigation"> = home ? {
    companyName: home.companyName,
    logo: home.logo,
    ticker: home.ticker,
    offers: home.offers,
    navigation: home.navigation,
  } : {
    companyName: "RanRek Technologies",
    logo: "",
    ticker: null,
    offers: [],
    navigation: [
      { title: "Home", link: "/" }, { title: "About Us", link: "/#about" }, { title: "Services", link: "/services" },
      { title: "Blogs", link: "/blog" }, { title: "Career", link: "/hiring" }, { title: "Offers", link: "/offers" }, { title: "Contact Us", link: "/contact" },
    ],
  };

  return (
    <div className={slug === "contact" ? "home-site contact-page-site" : "home-site"}>
      <ScrollProgress />
      <SiteHeader data={headerData} />
      <DetailPage slug={slug} fallback={fallback} page={page} home={home} hiringPosts={hiringPosts} />
      <DetailFooter home={home} />
      <FloatingWhatsApp number={home?.contact.whatsapp || "+917974266346"} />
    </div>
  );
}
