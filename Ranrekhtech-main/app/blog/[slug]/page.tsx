import type { Metadata } from "next";
import Image from "next/image";
import { topic,quote } from "@/lib/public/packages";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { loadPublicHome } from "@/lib/home/store";
import { slugify } from "@/lib/public/site-utils";
import { PageShell } from "@/components/public/page-shell";
import { Breadcrumbs, JsonLd } from "@/components/public/seo-elements";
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
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: post.title, path: `/blog/${slug}` }]} />
      <JsonLd data={articleJsonLd({ title: post.title, description: post.body.split(/\n\s*\n/)[0]?.slice(0, 160) || post.title, path: `/blog/${slug}`, image: post.image && !post.image.startsWith("/api/media/") ? post.image : undefined, datePublished: post.subtitle || undefined })} />
      <main className="public-page">
        <article className="public-article">
          <p className="public-page-eyebrow">{post.icon || "RanRek Journal"}</p>
          <h1>{post.title}</h1>
          {post.subtitle && (
            <p className="public-article-meta">
              <time dateTime={post.subtitle}>
                {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(post.subtitle))}
              </time>
            </p>
          )}
          {post.image && (
            <div className="public-article-cover">
              <Image src={post.image} alt={post.title} fill sizes="(max-width: 900px) 92vw, 860px" unoptimized={post.image.startsWith("/api/media/")} />
            </div>
          )}
          <div className="public-article-body">
            {post.body.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          <div className="public-article-cta">
            <p>Want help applying this to your business?</p>
            <Link className="home-cta home-cta-primary" href={quote(topic(post.icon+" "+post.title))}>Talk to our team <span>→</span></Link>
            <Link href="/services">Explore our services</Link>
            <Link href="/blog">← All articles</Link>
          </div>
        {related.length>0 && <aside className="related"><h2>Related articles</h2>{related.map(item=><Link key={item.title} href={"/blog/"+slugify(item.title)}>{item.title} &rarr;</Link>)}</aside>}</article>
      </main>
    </PageShell>
  );
}
