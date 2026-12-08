import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { compare, hash } from "bcryptjs";
import { randomInt } from "node:crypto";
import { generateSecret, generateURI, verify } from "otplib";
import QRCode from "qrcode";
import { z } from "zod";
import { authStore } from "@/lib/auth/store";
import { digest, token, keyedHash, equal, encrypt, decrypt } from "@/lib/auth/crypto";
import { cookieOptions, SESSION_COOKIE, CHALLENGE_COOKIE, CSRF_COOKIE, createSession } from "@/lib/auth/session";
import { loginSchema, methodSchema, codeSchema, emptySchema } from "@/lib/auth/schemas";
import { sendCode } from "@/lib/auth/email";
import { AuthError, reserve, refund, clientIP } from "@/lib/rate-limit";


const dummyHash = hash("unused-password-timing-protection", 12);
const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

async function challenge() {
  const raw = (await cookies()).get(CHALLENGE_COOKIE)?.value;
  if (!raw || !/^[a-f0-9]{64}$/.test(raw)) throw new AuthError("Your login has expired. Sign in again.", 401);
  const store = await authStore();
  const pending = await store.challenges.findOne({ _id: digest(raw), expiresAt: { $gt: new Date() } });
  if (!pending) throw new AuthError("Your login has expired. Sign in again.", 401);
  const user = await store.users.findOne({ _id: pending.userId, active: true });
  if (!user) throw new AuthError("Your login has expired. Sign in again.", 401);
  return { pending, user, ...store };
}
function csrf(request: NextRequest, cookie: string | undefined) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (!configured) throw new Error("NEXT_PUBLIC_SITE_URL is required.");
  if (request.headers.get("origin") !== new URL(configured).origin ||
      request.headers.get("sec-fetch-site") === "cross-site" ||
      !request.headers.get("content-type")?.startsWith("application/json") ||
      !cookie || !equal(cookie, request.headers.get("x-csrf-token") || "")) {
    throw new AuthError("Request verification failed. Refresh and try again.", 403);
  }
}
export async function GET(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  if ((await context.params).action !== "csrf") return json({ error: "Not found" }, 404);
  const raw = token();
  const response = json({ csrf: raw });
  response.cookies.set(CSRF_COOKIE, raw, { ...cookieOptions, maxAge: 3600 });
  return response;
}
export async function POST(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  try {
    const jar = await cookies();
    csrf(request, jar.get(CSRF_COOKIE)?.value);
    const { action } = await context.params;
    const ip = clientIP(request.headers);
    await reserve("auth-traffic", ip, 80, 15 * 60 * 1000);
    if (Number(request.headers.get("content-length") || 0) > 4096) throw new AuthError("Request too large.", 413);
    const text = await request.text();
    if (text.length > 4096) throw new AuthError("Request too large.", 413);
    let body: unknown;
    try { body = JSON.parse(text); } catch { throw new AuthError("Invalid request."); }
    if (action === "login") {
      const input = loginSchema.parse(body);
      const ipAttempt = await reserve("password-ip", ip);
      const store = await authStore();
      const user = await store.users.findOne({
        $or: [{ email: input.identifier }, { username: input.identifier }],
      });
      // Aliases share the same account bucket.
      const accountAttempt = await reserve("password-account", user?._id.toHexString() || input.identifier);
      const valid = await compare(input.password, user?.passwordHash || await dummyHash);
      if (!valid || !user?.active || !["admin", "super-admin"].includes(user.role)) {
        throw new AuthError("Invalid username/email or password.", 401);
      }
      await Promise.all([refund(ipAttempt), refund(accountAttempt)]);
      const raw = token();
      await store.challenges.insertOne({
        _id: digest(raw), userId: user._id, expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });
      // A password alone never creates a session.
      jar.set(CHALLENGE_COOKIE, raw, { ...cookieOptions, maxAge: 600 });
      return json({ step: user.mfaMethod || "choose", setup: !user.mfaMethod });
    }
    if (action === "method") {
      const { method } = methodSchema.parse(body);
      const { pending, user, challenges } = await challenge();
      await reserve("mfa-delivery", user._id.toHexString(), 10);
      if (user.mfaMethod && user.mfaMethod !== method) throw new AuthError("Use your enrolled verification method.", 403);
      if (pending.method && pending.method !== method) throw new AuthError("Sign in again to choose another method.", 409);
      if (method === "totp") {
        const secret = user.totpSecret ? decrypt(user.totpSecret) : pending.secret ? decrypt(pending.secret) : generateSecret();
        await challenges.updateOne({ _id: pending._id }, { $set: { method, secret: encrypt(secret) } });
        const setup = !user.mfaMethod;
        return json({
          step: "totp", setup,
          ...(setup ? { secret, qr: await QRCode.toDataURL(generateURI({ issuer: "RanRek Technologies", label: user.email, secret })) } : {}),
        });
      }
      const code = randomInt(0, 1000000).toString().padStart(6, "0");
      const updated = await challenges.updateOne({
        _id: pending._id,
        $or: [{ sentAt: { $exists: false } }, { sentAt: { $lte: new Date(Date.now() - 60000) } }],
      }, { $set: { method, sentAt: new Date(), codeHash: keyedHash(pending._id + ":" + code), codeExpiresAt: new Date(Date.now() + 5 * 60 * 1000) } });
      if (!updated.modifiedCount) throw new AuthError("Wait 60 seconds before requesting another email.", 429);
      await sendCode(user.email, code);
      return json({ step: "email", setup: !user.mfaMethod });
    }
    if (action === "verify") {
      const { code } = codeSchema.parse(body);
      const { pending, user, users, challenges, audit } = await challenge();
      const ipAttempt = await reserve("verify-ip", ip);
      const accountAttempt = await reserve("verify-account", user._id.toHexString());
      let valid = false;
      const step = Math.floor(Date.now() / 30000);
      if (pending.method === "email") {
        valid = !!pending.codeHash && !!pending.codeExpiresAt && pending.codeExpiresAt > new Date() &&
          equal(pending.codeHash, keyedHash(pending._id + ":" + code));
      } else if (pending.method === "totp" && pending.secret) {
        const result = await verify({ secret: decrypt(pending.secret), token: code, epochTolerance: 0 });
        valid = result.valid;
      }
      if (!valid) throw new AuthError("Invalid or expired verification code.", 401);
      // Atomic update prevents TOTP replay across simultaneous login challenges.
      const update = await users.updateOne({
        _id: user._id, active: true,
        ...(user.mfaMethod ? { mfaMethod: pending.method } : { mfaMethod: { $exists: false } }),
        ...(pending.method === "totp" ? { $or: [{ lastTotpStep: { $exists: false } }, { lastTotpStep: { $lt: step } }] } : {}),
      }, { $set: {
        mfaMethod: pending.method!, twoFactorEnabled: true, updatedAt: new Date(),
        ...(pending.method === "totp" ? { totpSecret: pending.secret!, lastTotpStep: step } : {}),
      } });
      if (!update.matchedCount) throw new AuthError("Code already used or security settings changed. Sign in again.", 401);
      const consumed = await challenges.deleteOne({ _id: pending._id, expiresAt: { $gt: new Date() } });
      if (!consumed.deletedCount) throw new AuthError("This login has already been used.", 401);
      await createSession(user);
      jar.set(CHALLENGE_COOKIE, "", { ...cookieOptions, maxAge: 0 });
      await Promise.all([refund(ipAttempt), refund(accountAttempt)]);
      await audit.insertOne({ user: user._id, action: user.mfaMethod ? "login" : "mfa-enrolled", target: "AdminUser:" + user._id.toHexString(), createdAt: new Date() });
      return json({ redirect: "/admin" });
    }
    if (action === "logout") {
      emptySchema.parse(body);
      const raw = jar.get(SESSION_COOKIE)?.value;
      if (raw) {
        const { sessions } = await authStore();
        await sessions.deleteOne({ _id: digest(raw) });
      }
      jar.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
      jar.set(CHALLENGE_COOKIE, "", { ...cookieOptions, maxAge: 0 });
      return json({ redirect: "/admin/login" });
    }
    return json({ error: "Not found" }, 404);
  } catch (error) {
    if (error instanceof z.ZodError) return json({ error: "Please check the entered information." }, 400);
    if (error instanceof AuthError) return json({ error: error.message }, error.status);
    // Never disclose database/SMTP errors, connection strings or codes.
    console.error("Admin authentication operation failed.");
    return json({ error: "Sign-in is temporarily unavailable. Please try again later." }, 503);
  }
}