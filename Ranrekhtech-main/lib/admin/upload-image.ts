import sharp from "sharp";
import { authorizeContent, contentJSON, contentError, readBoundedBody } from "@/lib/admin/content-api";
import { logoFileSchema } from "@/lib/admin/content-schemas";
import { auditContent } from "@/lib/admin/content-store";
import { MediaAssetModel } from "@/models/media-asset";
import { connectDB } from "@/lib/db";
import { AuthError, reserve } from "@/lib/rate-limit";

export async function uploadImage(request: Request, action = "media.logo-upload") {
  try {
    const user = await authorizeContent(request, true, true);
    await reserve("logo-uploads", user._id.toHexString(), 10, 60000);
    const bytes = await readBoundedBody(request, 2097152 + 65536);
    let form: FormData;
    try { form = await new Response(Uint8Array.from(bytes).buffer, { headers: { "Content-Type": request.headers.get("content-type")! } }).formData(); }
    catch { throw new AuthError("Invalid upload."); }
    if ([...form.keys()].some(key => key !== "file") || form.getAll("file").length !== 1) throw new AuthError("Upload one image file.");
    const file = logoFileSchema.parse(form.get("file"));
    let buffer: Buffer, width: number, height: number;
    try {
      const source = Buffer.from(await file.arrayBuffer());
      const decoder = sharp(source, { limitInputPixels: 16777216, failOn: "warning" });
      const metadata = await decoder.metadata();
      const types: Record<string, string> = { png: "image/png", jpeg: "image/jpeg", webp: "image/webp" };
      if (!metadata.format || types[metadata.format] !== file.type || !metadata.width || !metadata.height ||
          metadata.width > 4096 || metadata.height > 4096 || (metadata.pages ?? 1) !== 1) throw new Error("Invalid image");
      const output = await decoder.rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 90 }).toBuffer({ resolveWithObject: true });
      buffer = output.data; width = output.info.width; height = output.info.height;
      if (buffer.length > 2097152) throw new Error("Output too large");
    } catch { throw new AuthError("Use a valid static PNG, JPEG or WebP image, up to 4096 × 4096 pixels and 2 MB."); }
    const db = await connectDB();
    const asset = new MediaAssetModel({ data: buffer, contentType: "image/webp", size: buffer.length, width, height, createdBy: user._id });
    await db.connection.transaction(async session => {
      await asset.save({ session });
      await auditContent(user._id, action, "MediaAsset:" + asset._id.toHexString(), session);
    });
    return contentJSON({ url: "/api/media/" + asset._id.toHexString() }, 201);
  } catch (error) { return contentError(error); }
}