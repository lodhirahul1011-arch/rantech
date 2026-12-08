import { cookies } from "next/headers";
import { authStore } from "./store";
import { digest, token } from "./crypto";
import type { AdminUser } from "@/models/auth";

export const SESSION_COOKIE = "ranrek_session";
export const CHALLENGE_COOKIE = "ranrek_challenge";
export const CSRF_COOKIE = "ranrek_csrf";
export const cookieOptions = { httpOnly: true, secure: true, sameSite: "strict" as const, path: "/" };
export async function readSession(raw?: string) {
  if (!raw || !/^[a-f0-9]{64}$/.test(raw)) return null;
  const { sessions, users } = await authStore();
  const session = await sessions.findOne({ _id: digest(raw), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  const user = await users.findOne({ _id: session.userId, active: true });
  return user && ["admin", "super-admin"].includes(user.role) ? user : null;
}
export async function requireAdmin(): Promise<AdminUser> {
  const user = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user) throw new Error("Unauthorized");
  return user;
}
export async function createSession(user: AdminUser) {
  const { sessions } = await authStore();
  const raw = token();
  await sessions.insertOne({ _id: digest(raw), userId: user._id, expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000) });
  (await cookies()).set(SESSION_COOKIE, raw, { ...cookieOptions, maxAge: 8 * 60 * 60 });
}