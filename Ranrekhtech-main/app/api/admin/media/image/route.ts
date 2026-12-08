import { uploadImage } from "@/lib/admin/upload-image";
export async function POST(request: Request) { return uploadImage(request, "media.hero-upload"); }