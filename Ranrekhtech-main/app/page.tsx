import { Fragment, Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { loadPublicHome } from "@/lib/home/store";
import { SiteHeader } from "@/components/public/site-header";
import { Benefits, Process } from "@/components/public/studio";
// import { Work } from "@/components/public/work";
import { Enquiry } from "@/components/public/enquiry";
import { expandedFaq } from "@/lib/public/packages";
import { HomeBlogs } from "@/components/public/home-blogs";
import { HomeFaq } from "@/components/public/home-faq";
import { HomeFooter } from "@/components/public/home-footer";
import { HomeServicesShowcase } from "@/components/public/home-services-showcase";
import { HomeStats } from "@/components/public/home-stats";
import { HomeTestimonials } from "@/components/public/home-testimonials";
import { HomeAbout } from "@/components/public/home-about";
import { HomeHero } from "@/components/public/home-hero";
import { JsonLd } from "@/components/public/seo-elements";
import { DEFAULT_DESCRIPTION, faqJsonLd, pageMetadata } from "@/lib/public/seo";
import "./home.css";
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const data = await loadPublicHome();
  if (!data)
    return pageMetadata({
      title:
        "RanRek Technologies | Software, Websites, Marketing, SEO & Hiring in Bhopal",
      description: DEFAULT_DESCRIPTION,
      path: "/",
    });
  const metadata = pageMetadata({
    title:
      data.seoTitle ||
      `${data.companyName || "RanRek Technologies"} | Software, Websites, Marketing, SEO & Hiring in Bhopal`,
    description: data.seoDescription || DEFAULT_DESCRIPTION,
    path: "/",
  });
  // A CMS-uploaded favicon wins over the bundled brand icon when set.
  return data.favicon
    ? { ...metadata, icons: { icon: data.favicon } }
    : metadata;
}
async function PublishedHome() {
  await connection();
  const data = await loadPublicHome();
  if (!data)
    return (
      <main aria-label="Website content not published" className="min-h-dvh" />
    );
  const faq = data.faq && { ...data.faq, items: expandedFaq(data.faq.items) };
  const rendered = {
    hero: data.hero && <HomeHero data={data} />,
    about: data.about && <HomeAbout section={data.about} />,
    "service-showcase": data.serviceShowcase && (
      <>
        <HomeServicesShowcase
          section={data.serviceShowcase}
          companyName={data.companyName}
        />
        {/* <Work /> */}
      </>
    ),
    "service-features": <Process />,
    testimonials: !!data.testimonials?.items.length && (
      <HomeTestimonials section={data.testimonials} />
    ),
    stats: data.stats && <HomeStats section={data.stats} />,
    comparison: data.comparison && <Benefits section={data.comparison} />,
    "blog-preview": data.blogs && <HomeBlogs section={data.blogs} />,
    faq: faq && <HomeFaq section={faq} />,
    footer: data.footer && (
      <>
        <section className="studio quick">
          <div>
            <small>Free project estimate</small>
            <h2>What are you planning?</h2>
            <p>
              Share the problem, your audience and any deadlines. We will use
              your brief to discuss scope and costs.
            </p>
          </div>
          <Enquiry quick />
        </section>
        <HomeFooter
          section={data.footer}
          companyName={data.companyName}
          logo={data.logo}
          tagline={data.tagline}
          contact={data.contact}
          socialLinks={data.socialLinks}
        />
      </>
    ),
  };
  return (
    <div className="home-site">
      <JsonLd data={faq ? faqJsonLd(faq.items) : null} />
      <SiteHeader data={data} />
      <main>
        {data.sectionOrder.map((type) => (
          <Fragment key={type}>
            {rendered[type as keyof typeof rendered]}
          </Fragment>
        ))}
      </main>
    </div>
  );
}
export default function HomePage() {
  // No blank "loading" screen: render nothing in the fallback so the page
  // paints as soon as content is ready instead of flashing an empty state.
  return (
    <Suspense fallback={null}>
      <PublishedHome />
    </Suspense>
  );
}
