import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { ServiceModel } from "@/models/service";
import { authorizeContent, contentJSON, contentError, readContentJSON } from "@/lib/admin/content-api";
import { serviceSaveSchema } from "@/lib/admin/content-schemas";
import { auditContent, loadServices, takeRevision } from "@/lib/admin/content-store";
import { AuthError } from "@/lib/rate-limit";

export async function GET(request: Request) {
  try { await authorizeContent(request); return contentJSON(await loadServices()); } catch (error) { return contentError(error); }
}
export async function POST(request: Request) {
  try {
    const user = await authorizeContent(request, true);
    const { revision, ...fields } = serviceSaveSchema.parse(await readContentJSON(request));
    const db = await connectDB();
    await db.connection.transaction(async session => {
      await takeRevision("services", revision, session);
      const count = await ServiceModel.countDocuments({}).session(session);
      if (count >= 1000) throw new AuthError("The service limit has been reached.");
      const last = await ServiceModel.findOne().sort({ order: -1 }).session(session);
      const service = new ServiceModel({ ...fields, order: (last?.order ?? -1) + 1 });
      await service.save({ session });
      await auditContent(user._id, "services.create", "Service:" + service._id.toHexString(), session);
    });
    revalidatePath("/", "layout");
    return contentJSON({ revision: revision + 1, message: "Service added." }, 201);
  } catch (error) { return contentError(error); }
}