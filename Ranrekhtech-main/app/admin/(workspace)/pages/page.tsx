import Link from "next/link";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { loadPageDirectory } from "@/lib/admin/page-store";
export default async function PagesPage() {
  await connection(); await requireAdmin();
  const pages = await loadPageDirectory();
  return <div>
    <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary dark:text-accent">Website content</p>
    <h1 className="text-3xl font-bold">Pages</h1><p className="mb-7 mt-3 text-sm text-muted">Choose a page to manage its own sections. Pages not yet configured start as drafts.</p>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{pages.map(page => <Link key={page.slug} href={"/admin/sections?page=" + page.slug} className="rounded-2xl border border-border bg-surface p-5 transition hover:-translate-y-0.5 hover:border-accent">
      <div className="flex items-start justify-between gap-3"><h2 className="text-lg font-semibold">{page.title}</h2><span className="rounded-full border border-border bg-background px-2 py-1 text-[10px] text-muted">{!page.configured ? "Not set up" : page.published ? "Published" : "Draft"}</span></div>
      <p className="mt-3 text-sm text-muted">{page.sectionCount} sections</p>
      <p className="mt-5 text-sm font-semibold text-primary dark:text-accent">{page.configured || page.slug === "home" ? "Manage sections" : "Set up page"} →</p>
    </Link>)}</div>
  </div>;
}