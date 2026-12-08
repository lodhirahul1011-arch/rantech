import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { ServiceModel } from "@/models/service";
import { authorizeContent, contentJSON, contentError, readContentJSON } from "@/lib/admin/content-api";
import { idSchema, revisionSchema, serviceSaveSchema } from "@/lib/admin/content-schemas";
import { auditContent, takeRevision } from "@/lib/admin/content-store";
import { AuthError } from "@/lib/rate-limit";

type Context = { params: Promise<{ id: string }> };
export async function PUT(request: Request, context: Context) {
  try {
    const user = await authorizeContent(request, true);
    const id = idSchema.parse((await context.params).id);
    const { revision, ...fields } = serviceSaveSchema.parse(await readContentJSON(request));
    const db = await connectDB();
    await db.connection.transaction(async session => {
      await takeRevision("services", revision, session);
      const service = await ServiceModel.findById(id).session(session);
      if (!service) throw new AuthError("Service not found.", 404);
      service.set(fields); await service.save({ session });
      await auditContent(user._id, "services.update", "Service:" + id, session);
    });
    revalidatePath("/", "layout");
    return contentJSON({ revision: revision + 1, message: "Service saved." });
  } catch (error) { return contentError(error); }
}
export async function DELETE(request: Request, context: Context) {
  try {
    const user = await authorizeContent(request, true);
    const id = idSchema.parse((await context.params).id);
    const { revision } = revisionSchema.parse(await readContentJSON(request));
    const db = await connectDB();
    await db.connection.transaction(async session => {
      await takeRevision("services", revision, session);
      const deleted = await ServiceModel.deleteOne({ _id: id }).session(session);
      if (!deleted.deletedCount) throw new AuthError("Service not found.", 404);
      await auditContent(user._id, "services.delete", "Service:" + id, session);
    });
    revalidatePath("/", "layout");
    return contentJSON({ revision: revision + 1, message: "Service deleted." });
  } catch (error) { return contentError(error); }
}