import { HomeAbout } from "@/components/public/home-about";
import { initialHomeAbout } from "@/lib/home/about-seed";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { loadPublicHome } from "@/lib/home/store";
import { loadPublicHiringPosts, loadPublicPage } from "@/lib/home/public-page-store";
import { SiteHeader } from "@/components/public/site-header";
import { headerDataFromHome } from "@/components/public/page-shell";
import { DetailFooter, DetailPage } from "@/components/public/detail-pages";
import { Breadcrumbs } from "@/components/public/seo-elements";
import { pageMetadata } from "@/lib/public/seo";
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
    title: "Software, Marketing, SEO & Hiring Services in Bhopal",
    description: "From custom software and mobile apps to marketing, search optimization and international hiring, we bring the right expertise together.",
    eyebrow: "Our Services",
    highlights: ["Website development", "Digital marketing", "SEO and local search", "Global hiring"],
  },
  blog: {
    title: "Blog: Software, Marketing & SEO Insights",
    description: "Explore technology, marketing and business growth topics from the RanRek team.",
    eyebrow: "Blogs",
    highlights: ["Technology", "Digital growth", "SEO", "Hiring"],
  },
  hiring: {
    title: "Build your team across borders",
    description: "Hiring support for growing teams: clear role briefs, candidate sourcing and screening, and recruitment coordination across locations.",
    eyebrow: "Hiring Support",
    highlights: ["Clear role briefs", "Candidate sourcing", "International hiring"],
  },
  offers: {
    title: "Start with a free consultation",
    description: "Tell us what you want to build, improve or hire for. We will help you map the next step and prepare a clear proposal — no obligation.",
    eyebrow: "Offers & Consultation",
    highlights: ["Free first consultation", "Clear proposal", "No obligation"],
  },
  contact: {
    title: "Contact RanRek Technologies in Bhopal",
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

/** Search-result titles per page (H1s stay as the fallback titles above). */
const seoTitles: Record<string, string> = {
  about: "About RanRek Technologies | IT & Digital Services Company in Bhopal",
  services: "IT Services in Bhopal | Software, Websites, Marketing, SEO & Hiring – RanRek",
  blog: "Blog | Software, Marketing & SEO Insights – RanRek Technologies, Bhopal",
  hiring: "Hiring Support & Recruitment Services | RanRek Technologies, Bhopal",
  offers: "Free Consultation | Website, Software, Marketing & SEO – RanRek Technologies",
  contact: "Contact RanRek Technologies | Business Enquiries in Bhopal",
  portfolio: "Our Work | RanRek Technologies, Bhopal",
  industries: "Industries We Serve | RanRek Technologies, Bhopal",
};

const breadcrumbNames: Record<string, string> = {
  about: "About Us", services: "Services", blog: "Blog", hiring: "Hiring Support",
  offers: "Offers", contact: "Contact Us", portfolio: "Portfolio", industries: "Industries",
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
  return pageMetadata({
    title: page?.seoTitle || seoTitles[slug] || `${fallback.title} | RanRek Technologies, Bhopal`,
    description: page?.seoDescription || fallback.description,
    path: `/${slug}`,
  });
}

export default async function PublicPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const fallback = fallbacks[slug];
  if (!fallback) notFound();

  const [home, page, hiringPosts] = await Promise.all([loadPublicHome(), loadPublicPage(slug), slug === "hiring" ? loadPublicHiringPosts() : Promise.resolve([])]);
  const headerData = headerDataFromHome(home);

  return (
    <div className={slug === "contact" ? "home-site contact-page-site" : "home-site"}>
      <SiteHeader data={headerData} />
      {!["hiring", "blog", "contact", "offers", "services", "about"].includes(slug) && <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: breadcrumbNames[slug] || fallback.eyebrow, path: `/${slug}` }]} />}
      {slug === "about" ? (
        <main className="about-page">
          <HomeAbout standalone section={home?.about ?? initialHomeAbout} />
        </main>
      ) : (
        <DetailPage slug={slug} fallback={fallback} page={page} home={home} hiringPosts={hiringPosts} />
      )}
      <DetailFooter home={home} />
    </div>
  );
}
