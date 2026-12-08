import { SectionModel, PageModel } from "@/models";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { MediaAssetModel } from "@/models/media-asset";
import { SiteSettingsModel } from "@/models/site-settings";
import { readSession, SESSION_COOKIE } from "@/lib/auth/session";
import { idSchema } from "@/lib/admin/content-schemas";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const parsed = idSchema.safeParse((await context.params).id);
    if (!parsed.success) return new Response("Not found", { status: 404 });
    await connectDB();
    let published = !!await SiteSettingsModel.exists({ _id: "global", logo: "/api/media/" + parsed.data });
    if (!published) {
      const candidates = await SectionModel.find({ visible: true, $or: [{ image: "/api/media/" + parsed.data }, { "items.image": "/api/media/" + parsed.data }, { "featureGroups.features.image": "/api/media/" + parsed.data }] }).select("page");
      published = !!await PageModel.exists({ _id: { $in: candidates.map(s => s.page) }, published: true });
    }
    if (!published && !await readSession((await cookies()).get(SESSION_COOKIE)?.value)) return new Response("Not found", { status: 404 });
    const asset = await MediaAssetModel.findById(parsed.data).select("+data");
    if (!asset) return new Response("Not found", { status: 404 });
    return new Response(Uint8Array.from(asset.data).buffer, { headers: {
      "Content-Type": "image/webp", "Content-Length": String(asset.size),
      "Content-Disposition": 'inline; filename="logo.webp"',
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": published ? "public, max-age=86400" : "private, no-store",
    } });
  } catch { return new Response("Unable to load image", { status: 503, headers: { "Cache-Control": "no-store" } }); }
}