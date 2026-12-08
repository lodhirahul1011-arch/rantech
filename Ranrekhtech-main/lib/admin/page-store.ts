import "server-only";
import { orderHomeSections, homeSectionLabels } from "@/lib/home/section-order";
import { connectDB } from "@/lib/db";
import { PageModel, SectionModel } from "@/models";
import { AdminRevisionModel } from "@/models/admin-revision";
import { pageCatalog, homeReservedTypes, type PageDirectoryEntry, type PageWorkspace } from "./page-schemas";

export async function loadPageDirectory(): Promise<PageDirectoryEntry[]> {
  await connectDB();
  const [pages, counts] = await Promise.all([
    PageModel.find().sort({ title: 1 }),
    SectionModel.aggregate<{ _id: unknown; count: number }>([{ $group: { _id: "$page", count: { $sum: 1 } } }]),
  ]);
  const count = new Map(counts.map(row => [String(row._id), row.count]));
  const catalog = [...pageCatalog, ...pages.filter(page => !pageCatalog.some(item => item.slug === page.slug)).map(page => ({ slug: page.slug, title: page.title }))];
  return catalog.map(item => {
    const page = pages.find(p => p.slug === item.slug);
    return { ...item, title: page?.title ?? item.title, configured: !!page, published: page?.published ?? false, sectionCount: page ? count.get(String(page._id)) ?? 0 : 0 };
  });
}
export async function loadPageWorkspace(slug: string): Promise<PageWorkspace | null> {
  const db = await connectDB();
  return db.connection.transaction(async session => {
    const page = await PageModel.findOne({ slug }).session(session);
    if (!page) return null;
    const revision = await AdminRevisionModel.findById("page:" + slug).session(session);
    const allSections = await SectionModel.find({ page: page._id }).sort({ order: 1, _id: 1 }).session(session);
    const sections = allSections.filter(s => slug !== "home" || !homeReservedTypes.includes(s.type));
    const candidates = allSections.filter(s => slug !== "home" || !["navigation", "ticker"].includes(s.type)).map(s => ({ id: s._id.toHexString(), type: s.type, title: s.title, label: homeSectionLabels[s.type] ?? (s.title || s.type), visible: s.visible, supported: slug !== "home" || !!homeSectionLabels[s.type], order: s.order }));
    const layout = slug === "home" ? orderHomeSections(candidates, page.sectionOrder?.map(String)) : candidates;
    return {
      page: { slug, title: page.title, seoTitle: page.seoTitle, seoDescription: page.seoDescription, published: page.published },
      revision: revision?.version ?? 0, layout,
      sections: sections.map(s => ({
        id: s._id.toHexString(), type: s.type ?? "content", title: s.title ?? "", subtitle: s.subtitle ?? "", body: s.body ?? "",
        featureGroups: s.featureGroups ? JSON.parse(JSON.stringify(s.featureGroups)) : undefined, comparison: s.comparison ? JSON.parse(JSON.stringify(s.comparison)) : undefined, mediaMode: s.mediaMode ?? "image", image: s.image ?? "", order: s.order ?? 0, visible: s.visible, highlights: [...s.highlights],
        buttons: s.buttons.map(b => ({ label: b.label, href: b.href, variant: b.variant })),
        items: s.items.map(i => ({
          title: i.title ?? "", subtitle: i.subtitle ?? "", body: i.body ?? "", image: i.image ?? "", icon: i.icon ?? "", link: i.link ?? "",
          buttons: i.buttons.map(b => ({ label: b.label, href: b.href, variant: b.variant })),
          ...(i.preview ? { preview: JSON.parse(JSON.stringify(i.preview)) } : {}),
        })),
      })),
    };
  }, { readConcern: { level: "snapshot" } });
}