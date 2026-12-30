import { Fragment, Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { loadPublicHome } from "@/lib/home/store";
import { SiteHeader } from "@/components/public/site-header";
import { HomeComparison } from "@/components/public/home-comparison";
import { HomeBlogs } from "@/components/public/home-blogs";
import { HomeFaq } from "@/components/public/home-faq";
import { HomeFooter } from "@/components/public/home-footer";
import { HomeServiceFeatures } from "@/components/public/home-service-features";
import { HomeServicesShowcase } from "@/components/public/home-services-showcase";
import { HomeStats } from "@/components/public/home-stats";
import { HomeTestimonials } from "@/components/public/home-testimonials";
import { HomeAbout } from "@/components/public/home-about";
import { HomeHero } from "@/components/public/home-hero";
import "./home.css";
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const data = await loadPublicHome();
  if (!data) return { title: "RanRek Technologies | Software, Marketing, SEO & Hiring in Bhopal", description: "RanRek Technologies helps growing businesses in Bhopal and beyond with custom software, websites, digital marketing, SEO and hiring support." };
  return { title: data.seoTitle || `${data.companyName} | Software, Marketing, SEO & Hiring in Bhopal`, description: data.seoDescription || "Custom software, websites, digital marketing, SEO and hiring support for growing businesses.", icons: data.favicon ? { icon: data.favicon } : undefined };
}
async function PublishedHome() {
  await connection();
  const data = await loadPublicHome();
  if (!data) return <main aria-label="Website content not published" className="min-h-dvh" />;
  const rendered = {
    hero: data.hero && <HomeHero data={data} />,
    about: data.about && <HomeAbout section={data.about} />,
    "service-showcase": data.serviceShowcase && <HomeServicesShowcase section={data.serviceShowcase} companyName={data.companyName} />,
    "service-features": data.serviceFeatures && <HomeServiceFeatures section={data.serviceFeatures} />,
    testimonials: data.testimonials && <HomeTestimonials section={data.testimonials} />,
    stats: data.stats && <HomeStats section={data.stats} />,
    comparison: data.comparison && <HomeComparison section={data.comparison} />,
    "blog-preview": data.blogs && <HomeBlogs section={data.blogs} />,
    faq: data.faq && <HomeFaq section={data.faq} />,
    footer: data.footer && <HomeFooter section={data.footer} companyName={data.companyName} logo={data.logo} tagline={data.tagline} contact={data.contact} socialLinks={data.socialLinks} />,
  };
  return <div className="home-site"><SiteHeader data={data} /><main>{data.sectionOrder.map(type => <Fragment key={type}>{rendered[type as keyof typeof rendered]}</Fragment>)}</main></div>;
}
export default function HomePage() {
  // No blank "loading" screen: render nothing in the fallback so the page
  // paints as soon as content is ready instead of flashing an empty state.
  return <Suspense fallback={null}><PublishedHome /></Suspense>;
}
