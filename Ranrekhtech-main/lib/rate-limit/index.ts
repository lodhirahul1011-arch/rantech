import { authStore } from "@/lib/auth/store";
import { keyedHash } from "@/lib/auth/crypto";

export class AuthError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}
const WINDOW = 15 * 60 * 1000;
/** Atomic reservations count in-flight checks, preventing parallel login bypasses. */
export async function reserve(scope: string, identity: string, max = 5, windowMs = WINDOW) {
  const { limits } = await authStore();
  const id = keyedHash(scope + ":" + identity);
  const now = new Date();
  const reset = new Date(now.getTime() + windowMs);
  const bucket = await limits.findOneAndUpdate(
    { _id: id },
    [{
      $set: {
        count: { $cond: [{ $lte: [{ $ifNull: ["$resetAt", new Date(0)] }, now] }, 1, { $add: ["$count", 1] }] },
        resetAt: { $cond: [{ $lte: [{ $ifNull: ["$resetAt", new Date(0)] }, now] }, reset, "$resetAt"] },
        expiresAt: new Date(now.getTime() + 2 * windowMs),
      },
    }, {
      $set: {
        resetAt: { $cond: [{ $eq: ["$count", max] }, reset, "$resetAt"] },
      },
    }],
    { upsert: true, returnDocument: "after" },
  );
  if (!bucket || bucket.count > max) throw new AuthError("Too many attempts. Please try again in 15 minutes.", 429);
  return { id, resetAt: bucket.resetAt };
}
export async function refund(reservation: { id: string; resetAt: Date }) {
  const { limits } = await authStore();
  await limits.updateOne(
    { _id: reservation.id, resetAt: reservation.resetAt, count: { $gt: 0 } },
    { $inc: { count: -1 } },
  );
}
export function clientIP(headers: Headers) {
  // Only Vercel's trusted ingress may supply the client IP. Local requests share one bucket.
  return process.env.VERCEL === "1"
    ? (headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown")
    : "local";
}