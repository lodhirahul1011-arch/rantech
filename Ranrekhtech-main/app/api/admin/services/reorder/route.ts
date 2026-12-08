import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { ServiceModel } from "@/models/service";
import { authorizeContent, contentJSON, contentError, readContentJSON } from "@/lib/admin/content-api";
import { reorderSchema } from "@/lib/admin/content-schemas";
import { auditContent, takeRevision } from "@/lib/admin/content-store";
import { AuthError } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const user = await authorizeContent(request, true);
    const { revision, ids } = reorderSchema.parse(await readContentJSON(request));
    const db = await connectDB();
    await db.connection.transaction(async session => {
      await takeRevision("services", revision, session);
      const existing = await ServiceModel.find().select("_id").session(session);
      const actual = new Set(existing.map(item => item._id.toHexString()));
      if (ids.length !== actual.size || ids.some(id => !actual.has(id))) throw new AuthError("The service list changed. Reload before reordering.", 409);
      if (ids.length) await ServiceModel.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })), { session });
      await auditContent(user._id, "services.reorder", "Service:all", session);
    });
    revalidatePath("/", "layout");
    return contentJSON({ revision: revision + 1, message: "Service order saved." });
  } catch (error) { return contentError(error); }
}