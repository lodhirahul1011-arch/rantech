"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import type { PageDirectoryEntry } from "@/lib/admin/page-schemas";
export function PagePicker({ pages, selected }: { pages: PageDirectoryEntry[]; selected: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return <div className="mb-6 rounded-2xl border border-border bg-surface p-4 sm:flex sm:items-center sm:justify-between sm:gap-6">
    <div><p className="text-sm font-semibold">Choose a website page</p><p className="mt-1 text-xs text-muted">Each page has its own sections and publishing settings.</p></div>
    <label className="mt-3 block text-sm sm:mt-0 sm:min-w-60"><span className="sr-only">Website page</span>
      <select aria-label="Website page" value={selected} disabled={pending} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-foreground disabled:opacity-50" onChange={event => {
        const slug = event.target.value;
        if (document.querySelector('[data-editor-dirty="true"]') && !window.confirm("Switch pages and discard unsaved changes?")) { event.target.value = selected; return; }
        startTransition(() => router.push("/admin/sections?page=" + encodeURIComponent(slug)));
      }}>{pages.map(page => <option value={page.slug} key={page.slug}>{page.title}{page.configured ? "" : " · Not set up"}</option>)}</select>
    </label>
  </div>;
}