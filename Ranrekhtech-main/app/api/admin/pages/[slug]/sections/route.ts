import { Types } from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { PageModel, SectionModel } from "@/models";
import { authorizeContent, readContentJSON, contentJSON, contentError } from "@/lib/admin/content-api";
import { pageSlugSchema, sectionMutationSchema, homeReservedTypes } from "@/lib/admin/page-schemas";
import { loadPageWorkspace } from "@/lib/admin/page-store";
import { takeRevision, auditContent } from "@/lib/admin/content-store";
import { AuthError } from "@/lib/rate-limit";
type Context = { params: Promise<{ slug: string }> };
export async function GET(request: Request, context: Context) {
  try {
    await authorizeContent(request);
    const slug = pageSlugSchema.parse((await context.params).slug), data = await loadPageWorkspace(slug);
    if (!data) throw new AuthError("Page not found.", 404);
    return contentJSON(data);
  } catch (e) { return contentError(e); }
}
export async function PUT(request: Request, context: Context) {
  try {
    const user = await authorizeContent(request, true);
    const slug = pageSlugSchema.parse((await context.params).slug);
    const input = sectionMutationSchema.parse(await readContentJSON(request));
    const db = await connectDB();
    let selectedId: string | undefined;
    await db.connection.transaction(async session => {
      await takeRevision(`page:${slug}`, input.revision, session);
      const page = await PageModel.findOne({ slug }).session(session);
      if (!page) throw new AuthError("Page not found.", 404);
      const filter = { page: page._id, ...(slug === "home" ? { type: { $nin: homeReservedTypes } } : {}) };
      if (input.operation === "layout") {
        if (slug !== "home") throw new AuthError("Use section reordering for this page.");
        const sections = await SectionModel.find({ page: page._id, type: { $nin: ["navigation", "ticker"] } }).select("_id").session(session);
        const ids = new Set(sections.map(s => s._id.toHexString()));
        if (ids.size !== input.ids.length || input.ids.some(id => !ids.has(id))) throw new AuthError("The section list changed. Reload before reordering.", 409);
        page.sectionOrder = input.ids.map(id => new Types.ObjectId(id)); await page.save({ session });
        if (input.ids.length) await SectionModel.bulkWrite(input.ids.map((id, order) => ({ updateOne: { filter: { _id: id, page: page._id }, update: { $set: { order } } } })), { session });
        await auditContent(user._id, "sections.reorder", "Page:" + page._id.toHexString(), session);
      } else if (input.operation === "page") {
        if (slug === "home") throw new AuthError("Use the Home publishing tab for Home.");
        page.set(input.page); await page.save({ session });
        await auditContent(user._id, "pages.update", "Page:" + page._id.toHexString(), session);
      } else if (input.operation === "save") {
        if (slug === "home" && homeReservedTypes.includes(input.section.type)) throw new AuthError("Use the dedicated Home tabs for hero, ticker and navbar.");
        let section = input.id ? await SectionModel.findOne({ ...filter, _id: input.id }).session(session) : null;
        if (input.id && !section) throw new AuthError("Section not found on this page.", 404);
        if (!section) {
          if (await SectionModel.countDocuments({ page: page._id }).session(session) >= 200) throw new AuthError("This page has reached its section limit.");
          const last = await SectionModel.findOne({ page: page._id }).sort({ order: -1 }).session(session);
          section = new SectionModel({ page: page._id, order: (last?.order ?? -1) + 1 });
        }
        section.set(input.section); await section.save({ session });
        selectedId = section._id.toHexString();
        await auditContent(user._id, input.id ? "sections.update" : "sections.create", "Section:" + selectedId, session);
      } else if (input.operation === "delete") {
        const deleted = await SectionModel.deleteOne({ ...filter, _id: input.id }).session(session);
        if (!deleted.deletedCount) throw new AuthError("Section not found on this page.", 404);
        await auditContent(user._id, "sections.delete", "Section:" + input.id, session);
      } else {
        const sections = await SectionModel.find(filter).select("_id").session(session);
        const ids = new Set(sections.map(s => s._id.toHexString()));
        if (ids.size !== input.ids.length || input.ids.some(id => !ids.has(id))) throw new AuthError("The section list changed. Reload before reordering.", 409);
        if (input.ids.length) await SectionModel.bulkWrite(input.ids.map((id, order) => ({ updateOne: { filter: { _id: id, page: page._id }, update: { $set: { order: order + (slug === "home" ? 1 : 0) } } } })), { session });
        await auditContent(user._id, "sections.reorder", "Page:" + page._id.toHexString(), session);
      }
    });
    revalidatePath("/", "layout");
    return contentJSON({ ...await loadPageWorkspace(slug), selectedId });
  } catch (e) { return contentError(e); }
}