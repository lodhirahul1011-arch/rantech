import { connectDB } from "@/lib/db";
import { PageModel } from "@/models/page";
import { authorizeContent, readContentJSON, contentJSON, contentError } from "@/lib/admin/content-api";
import { createPageSchema } from "@/lib/admin/page-schemas";
import { loadPageDirectory } from "@/lib/admin/page-store";
import { takeRevision, auditContent } from "@/lib/admin/content-store";
import { AuthError } from "@/lib/rate-limit";
export async function GET(request: Request) {
  try { await authorizeContent(request); return contentJSON({ pages: await loadPageDirectory() }); } catch (e) { return contentError(e); }
}
export async function POST(request: Request) {
  try {
    const user = await authorizeContent(request, true);
    const fields = createPageSchema.parse(await readContentJSON(request));
    if (["home", "admin", "api"].includes(fields.slug)) throw new AuthError("Use the Home editor for Home, or choose another page slug.");
    const db = await connectDB();
    await db.connection.transaction(async session => {
      await takeRevision(`page:${fields.slug}`, 0, session);
      if (await PageModel.exists({ slug: fields.slug }).session(session)) throw new AuthError("This page already exists.", 409);
      const page = new PageModel(fields); await page.save({ session });
      await auditContent(user._id, "pages.create", "Page:" + page._id.toHexString(), session);
    });
    return contentJSON({ slug: fields.slug }, 201);
  } catch (e) { return contentError(e); }
}