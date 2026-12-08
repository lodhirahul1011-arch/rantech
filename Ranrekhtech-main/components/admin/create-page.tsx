"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminRequest } from "@/lib/admin/content-client";
import { createPageSchema } from "@/lib/admin/page-schemas";
import { editorInput, editorPanel, editorPrimary } from "./editor-styles";
export function CreatePage({ slug, title }: { slug: string; title: string }) {
  const router = useRouter();
  const [name, setName] = useState(title), [busy, setBusy] = useState(false), [error, setError] = useState("");
  return <section className={editorPanel}>
    <h1 className="text-2xl font-bold">{title} sections</h1><p className="mt-3 text-sm text-muted">Set up this page as a draft, then add and organize its sections.</p>
    <form className="mt-5 max-w-lg" onSubmit={async event => {
      event.preventDefault(); setError("");
      const parsed = createPageSchema.safeParse({ slug, title: name, seoTitle: "", seoDescription: "", published: false });
      if (!parsed.success) { setError("Enter a valid page title."); return; }
      setBusy(true);
      try { await adminRequest("/api/admin/pages", "POST", parsed.data); router.refresh(); }
      catch (e) { setError(e instanceof Error ? e.message : "Unable to create page."); setBusy(false); }
    }}>
      <label className="block text-sm">Page title<input required maxLength={300} value={name} disabled={busy} onChange={e => setName(e.target.value)} className={editorInput} /></label>
      <p className="mb-5 mt-2 text-xs text-muted">Page slug: {slug}</p>
      <button disabled={busy} type="submit" className={editorPrimary}>{busy ? "Creating…" : "Create page"}</button>
    </form>{error && <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-300">{error}</p>}
  </section>;
}