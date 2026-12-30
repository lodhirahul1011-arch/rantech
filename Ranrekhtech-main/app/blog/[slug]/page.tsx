import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { loadPublicHome } from "@/lib/home/store";
import { slugify } from "@/lib/public/site-utils";
import { PageShell } from "@/components/public/page-shell";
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
  if (!post) return { title: "Article not found | RanRek Technologies" };
  return {
    title: `${post.title} | RanRek Technologies, Bhopal`,
    description: post.body.split(/\n\s*\n/)[0]?.slice(0, 160),
  };
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const post = await findPost(slug);
  if (!post) notFound();

  return (
    <PageShell>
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
            <Link className="home-cta home-cta-primary" href="/contact">Talk to our team <span>→</span></Link>
            <Link href="/blog">← All articles</Link>
          </div>
        </article>
      </main>
    </PageShell>
  );
}
