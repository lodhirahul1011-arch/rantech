import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, CalendarDays } from "lucide-react";
import Image from "next/image";
import { topic,quote } from "@/lib/public/packages";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { loadPublicHome } from "@/lib/home/store";
import { slugify } from "@/lib/public/site-utils";
import { PageShell } from "@/components/public/page-shell";
import { JsonLd } from "@/components/public/seo-elements";
import { articleJsonLd, pageMetadata } from "@/lib/public/seo";
import "../../home.css";

export const instant = false;

async function findPost(slug: string) {
  const home = await loadPublicHome();
  return home?.blogs?.items.find(item => slugify(item.title) === slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const post = await findPost(slug);
  if (!post) return { title: "Article not found | RanRek Technologies", robots: { index: false, follow: false } };
  return pageMetadata({
    title: `${post.title} | RanRek Technologies, Bhopal`,
    description: post.body.split(/\n\s*\n/)[0]?.slice(0, 160) || post.title,
    path: `/blog/${slug}`,
    image: post.image && !post.image.startsWith("/api/media/") ? post.image : undefined,
    type: "article",
    publishedTime: post.subtitle || undefined,
  });
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const post = await findPost(slug);
  if (!post) notFound();

  const related = ((await loadPublicHome())?.blogs?.items ?? []).filter(item=>item.title!==post.title).sort((a,b)=>Number(b.icon===post.icon)-Number(a.icon===post.icon)).slice(0,2);
  return (
    <PageShell>
      <JsonLd data={articleJsonLd({ title: post.title, description: post.body.split(/\n\s*\n/)[0]?.slice(0, 160) || post.title, path: `/blog/${slug}`, image: post.image && !post.image.startsWith("/api/media/") ? post.image : undefined, datePublished: post.subtitle || undefined })} />
      <main className="public-page">
        <article className="journal-story">
          <div className="story-reading">
            <header className="story-header">
              <Link className="story-back" href="/blog"><ArrowLeft size={16} /> All articles</Link>
              <div className="story-meta">
                <span>{post.icon || "RanRek Journal"}</span>
                {post.subtitle && (
                  <time dateTime={post.subtitle}>
                    <CalendarDays size={15} />
                    {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(post.subtitle))}
                  </time>
                )}
              </div>
              <h1>{post.title}</h1>
            </header>
            <div className="story-text">
              {post.body.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
          <div className="story-rail">
            {post.image && (
              <div className="story-image">
                <Image src={post.image} alt="" fill priority sizes="(max-width: 800px) 90vw, (max-width: 1400px) 36vw, 460px" unoptimized={post.image.startsWith("/api/media/")} />
              </div>
            )}
            {related.length > 0 && (
              <aside className="story-related">
                <h2>Related articles</h2>
                {related.map(item => (
                  <Link key={item.title} href={"/blog/" + slugify(item.title)}>
                    {item.image && <Image src={item.image} alt="" width={82} height={60} unoptimized={item.image.startsWith("/api/media/")} />}
                    <span>{item.title}</span>
                    <ArrowUpRight size={17} />
                  </Link>
                ))}
              </aside>
            )}
          </div>
          <div className="story-contact">
            <p>Want help applying this to your business?</p>
            <Link href="/services">Explore our services</Link>
            <Link className="home-cta home-cta-primary" href={quote(topic(post.icon + " " + post.title))}>
              Talk to our team <ArrowUpRight size={17} />
            </Link>
          </div>
        </article>
      </main>
    </PageShell>
  );
}
