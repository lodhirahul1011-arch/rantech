import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { PageModel, SectionModel, SiteSettingsModel, OfferModel } from "@/models";
import { MediaAssetModel } from "@/models/media-asset";
import { authorizeContent, contentError, contentJSON, readContentJSON } from "@/lib/admin/content-api";
import { auditContent, takeRevision } from "@/lib/admin/content-store";
import { homeSaveSchema } from "@/lib/home/schemas";
import { loadHomeEditor } from "@/lib/home/store";
import { AuthError } from "@/lib/rate-limit";

export async function GET(request: Request) {
  try { await authorizeContent(request); return contentJSON(await loadHomeEditor()); } catch (error) { return contentError(error); }
}
export async function PUT(request: Request) {
  try {
    const user = await authorizeContent(request, true);
    const input = homeSaveSchema.parse(await readContentJSON(request));
    const db = await connectDB();
    await db.connection.transaction(async session => {
      await takeRevision("home", input.revision, session);
      const settings = await SiteSettingsModel.findById("global").session(session);
      if (!settings) throw new AuthError("Save your company name in Site Settings first.");
      const paths = [input.branding.logo, input.hero.image, ...input.hero.items.map(i => i.image)];
      for (const path of paths) {
        if (path.startsWith("/api/media/") && !await MediaAssetModel.exists({ _id: path.slice(11) }).session(session)) throw new AuthError("Upload a valid image first.");
      }
      if (settings.logo !== input.branding.logo || (settings.favicon ?? "") !== input.branding.favicon || settings.tagline !== input.branding.tagline) {
        await takeRevision("settings", input.settingsRevision, session);
        settings.set(input.branding); await settings.save({ session });
        await auditContent(user._id, "settings.update", "SiteSettings:global", session);
      }
      let page = await PageModel.findOne({ slug: "home" }).session(session);
      page ??= new PageModel({ slug: "home", title: "Home" });
      page.set({ published: input.published, seoTitle: input.seoTitle, seoDescription: input.seoDescription });
      await page.save({ session });
      for (const [type, fields] of [
        ["hero", input.hero],
        ["navigation", { visible: input.navigation.visible, items: input.navigation.items.map(i => ({ title: i.title, link: i.link })), order: 0 }],
        ["ticker", { visible: input.ticker.visible, title: input.ticker.title, buttons: [input.ticker.button], order: 0 }],
      ] as const) {
        let section = await SectionModel.findOne({ page: page._id, type }).session(session);
        section ??= new SectionModel({ page: page._id, type });
        section.set(fields); await section.save({ session });
      }
      for (const item of input.offers) {
        const { id, ...fields } = item;
        const offer = id ? await OfferModel.findById(id).session(session) : new OfferModel();
        if (!offer) throw new AuthError("An offer changed. Reload before saving.", 409);
        offer.set(fields); await offer.save({ session });
        await auditContent(user._id, "offers.update", "Offer:" + offer._id.toHexString(), session);
      }
      await auditContent(user._id, "home.update", "Page:" + page._id.toHexString(), session);
    });
    revalidatePath("/", "layout");
    return contentJSON(await loadHomeEditor());
  } catch (error) { return contentError(error); }
}