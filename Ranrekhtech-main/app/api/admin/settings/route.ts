import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { SiteSettingsModel } from "@/models/site-settings";
import { MediaAssetModel } from "@/models/media-asset";
import { authorizeContent, contentJSON, contentError, readContentJSON } from "@/lib/admin/content-api";
import { settingsSaveSchema } from "@/lib/admin/content-schemas";
import { auditContent, loadSettings, takeRevision } from "@/lib/admin/content-store";
import { AuthError } from "@/lib/rate-limit";

export async function GET(request: Request) {
  try { await authorizeContent(request); return contentJSON(await loadSettings()); } catch (error) { return contentError(error); }
}
export async function PUT(request: Request) {
  try {
    const user = await authorizeContent(request, true);
    const { revision, ...fields } = settingsSaveSchema.parse(await readContentJSON(request));
    const db = await connectDB();
    await db.connection.transaction(async session => {
      await takeRevision("settings", revision, session);
      let settings = await SiteSettingsModel.findById("global").session(session);
      if (fields.logo && fields.logo !== settings?.logo) {
        const id = fields.logo.match(/^\/api\/media\/([a-f0-9]{24})$/)?.[1];
        if (!id || !await MediaAssetModel.exists({ _id: id }).session(session)) throw new AuthError("Upload a valid logo first.");
      }
      settings ??= new SiteSettingsModel();
      settings.set(fields);
      await settings.save({ session });
      await auditContent(user._id, "settings.update", "SiteSettings:global", session);
    });
    revalidatePath("/", "layout");
    return contentJSON({ revision: revision + 1, message: "Site settings saved." });
  } catch (error) { return contentError(error); }
}