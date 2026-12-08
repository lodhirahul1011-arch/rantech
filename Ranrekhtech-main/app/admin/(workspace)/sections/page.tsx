import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { loadHomeEditor } from "@/lib/home/store";
import { loadPageDirectory, loadPageWorkspace } from "@/lib/admin/page-store";
import { pageSlugSchema } from "@/lib/admin/page-schemas";
import { HomeEditor } from "@/components/admin/home-editor";
import { PagePicker } from "@/components/admin/page-picker";
import { PageSectionEditor } from "@/components/admin/page-section-editor";
import { CreatePage } from "@/components/admin/create-page";

export default async function SectionsPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  await connection(); await requireAdmin();
  const parsed = pageSlugSchema.safeParse((await searchParams).page ?? "home");
  if (!parsed.success) notFound();
  const slug = parsed.data;
  const [directory, workspace] = await Promise.all([loadPageDirectory(), loadPageWorkspace(slug)]);
  const pages = directory.some(p => p.slug === slug) ? directory : [...directory, { slug, title: slug, configured: false, published: false, sectionCount: 0 }];
  const selected = pages.find(p => p.slug === slug)!;
  return <div>
    <PagePicker pages={pages} selected={slug} />
    {slug === "home" ? <HomeEditor key="home" initial={await loadHomeEditor()} pageConfigured={!!workspace}
      additional={workspace} /> :
      workspace ? <PageSectionEditor key={slug} initial={workspace} /> : <CreatePage key={slug} slug={slug} title={selected.title} />}
  </div>;
}