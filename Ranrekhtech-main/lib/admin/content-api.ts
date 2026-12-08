import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { readSession, SESSION_COOKIE, CSRF_COOKIE } from "@/lib/auth/session";
import { equal } from "@/lib/auth/crypto";
import { AuthError, reserve } from "@/lib/rate-limit";

export function contentJSON(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
export async function authorizeContent(request: Request, mutate = false, multipart = false) {
  const jar = await cookies();
  const user = await readSession(jar.get(SESSION_COOKIE)?.value);
  if (!user || !["admin", "super-admin"].includes(user.role)) throw new AuthError("Please sign in again.", 401);
  if (mutate) {
    await reserve("content-writes", user._id.toHexString(), 60, 60000);
    const origin = process.env.NEXT_PUBLIC_SITE_URL;
    const csrf = jar.get(CSRF_COOKIE)?.value;
    if (!origin || request.headers.get("origin") !== new URL(origin).origin ||
        request.headers.get("sec-fetch-site") === "cross-site" ||
        !csrf || !equal(csrf, request.headers.get("x-csrf-token") || "")) throw new AuthError("Request verification failed. Refresh and try again.", 403);
    const type = request.headers.get("content-type") || "";
    if (!(multipart ? type.startsWith("multipart/form-data;") : type.startsWith("application/json"))) throw new AuthError("Invalid content type.", 415);
  }
  return user;
}
export async function readBoundedBody(request: Request, max = 131072) {
  if (Number(request.headers.get("content-length") || 0) > max) throw new AuthError("Request is too large.", 413);
  const reader = request.body?.getReader();
  if (!reader) throw new AuthError("Request body is required.");
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      length += next.value.length;
      if (length > max) { await reader.cancel(); throw new AuthError("Request is too large.", 413); }
      chunks.push(next.value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks);
}
export async function readContentJSON(request: Request): Promise<unknown> {
  const buffer = await readBoundedBody(request);
  try { return JSON.parse(buffer.toString("utf8")); } catch { throw new AuthError("Invalid JSON."); }
}
export function contentError(error: unknown) {
  if (error instanceof AuthError) return contentJSON({ error: error.message }, error.status);
  if (error instanceof z.ZodError) return contentJSON({ error: error.issues.map(issue => issue.path.join(".") + ": " + issue.message).join(" ") }, 400);
  if (error instanceof mongoose.Error.ValidationError) return contentJSON({ error: "Please check the entered values." }, 400);
  if (error instanceof mongoose.Error.VersionError || (error as { code?: number })?.code === 11000) return contentJSON({ error: "Another admin changed these records. Reload before saving." }, 409);
  console.error("Admin content operation failed.");
  return contentJSON({ error: "Unable to save or load records. Please try again. A MongoDB replica set or Atlas connection is required for saves." }, 503);
}