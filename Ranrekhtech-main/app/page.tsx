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
import { FloatingWhatsApp, OurWorkSection, PricingSection, ScrollProgress, WorkflowSection } from "@/components/public/premium-sections";
import { LeadEnquiry } from "@/components/public/lead-enquiry";
import "./home.css";
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const data = await loadPublicHome();
  if (!data) return { robots: { index: false, follow: false } };
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ranrekhtech.com";
  return {
    title: data.seoTitle || data.companyName,
    description: data.seoDescription,
    alternates: { canonical: baseUrl },
    openGraph: { title: data.seoTitle || data.companyName, description: data.seoDescription, url: baseUrl, type: "website", images: data.logo ? [data.logo] : undefined },
    icons: data.favicon ? { icon: data.favicon } : undefined,
  };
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
  return <div className="home-site"><ScrollProgress /><SiteHeader data={data} /><main>{data.sectionOrder.filter(type => type !== "footer").map(type => <Fragment key={type}>{rendered[type as keyof typeof rendered]}</Fragment>)}</main><OurWorkSection /><PricingSection /><WorkflowSection /><section className="premium-section quick-enquiry" id="enquiry" aria-labelledby="quick-enquiry-title"><div className="premium-inner lead-enquiry-layout"><header className="premium-heading"><p>Start a Project</p><h2 id="quick-enquiry-title">Get a Free Quote</h2><div>Share the essentials. The team will review your requirements and respond according to the current support schedule.</div></header><LeadEnquiry /></div></section>{rendered.footer}<FloatingWhatsApp number={data.contact.whatsapp} /></div>;
}
export default function HomePage() {
  return <Suspense fallback={<main aria-label="Loading website" className="min-h-dvh animate-pulse bg-background" />}><PublishedHome /></Suspense>;
}
