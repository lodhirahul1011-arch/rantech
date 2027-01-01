import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, ObjectId } from "mongodb";
import { SMTPServer } from "smtp-server";
import selfsigned from "selfsigned";
import { chromium, type Browser, type Page } from "@playwright/test";
import { hash } from "bcryptjs";
import { generate } from "otplib";
import { decrypt, digest } from "../lib/auth/crypto";

const origin = "http://localhost:3107";
const password = "Integration-Test-Password!2026";
const artifacts = path.resolve("artifacts/auth");
const testDir = path.resolve(".auth-test");
let next: ChildProcess | undefined;
let browser: Browser | undefined;
let mongo: MongoMemoryServer | undefined;
let client: MongoClient | undefined;
let smtp: SMTPServer | undefined;
let logs = "";
const mail: string[] = [];

async function main() {
  await mkdir(artifacts, { recursive: true });
  await mkdir(testDir, { recursive: true });
  process.env.AUTH_SECRET = "isolated-auth-test-secret-".repeat(3);
  const cert = await selfsigned.generate([{ name: "commonName", value: "localhost" }], {
    notAfterDate: new Date(Date.now() + 86400000), keySize: 2048,
    extensions: [{ name: "subjectAltName", altNames: [{ type: 2, value: "localhost" }] }],
  });
  const certPath = path.join(testDir, "smtp-cert.pem");
  await writeFile(certPath, cert.cert);
  smtp = new SMTPServer({
    secure: true, key: cert.private, cert: cert.cert,
    authOptional: true, disabledCommands: ["AUTH"],
    onData(stream, _session, callback) {
      let body = "";
      stream.on("data", chunk => { body += chunk.toString(); });
      stream.on("end", () => { mail.push(body); callback(); });
    },
  });
  await new Promise<void>((resolve, reject) => { smtp!.once("error", reject); smtp!.listen(3465, "127.0.0.1", resolve); });
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri("ranrek_auth_test");
  client = await MongoClient.connect(uri);
  const db = client.db();
  const env = {
    ...process.env, MONGODB_URI: uri, AUTH_SECRET: process.env.AUTH_SECRET,
    NEXT_PUBLIC_SITE_URL: origin, SMTP_HOST: "localhost", SMTP_PORT: "3465",
    SMTP_SECURE: "true", SMTP_FROM: "test@ranrek.example",
    SMTP_USER: "", SMTP_PASSWORD: "", NODE_EXTRA_CA_CERTS: certPath,
    SUPER_ADMIN_EMAIL: "owner@ranrek.example", SUPER_ADMIN_USERNAME: "owner",
    SUPER_ADMIN_PASSWORD: password,
  };
  async function seed() {
    const proc = spawn(process.execPath, ["--import", "tsx", "scripts/seed-admin.ts"], { env, stdio: "pipe" });
    let output = "";
    proc.stdout.on("data", data => { output += data.toString(); });
    proc.stderr.on("data", data => { output += data.toString(); });
    const exit = await new Promise<number | null>(resolve => proc.on("exit", resolve));
    assert.equal(exit, 0, output);
  }
  await seed(); await seed();
  assert.equal(await db.collection("admin_users").countDocuments(), 1, "seed must be idempotent");
  const emailId = new ObjectId();
  await db.collection("admin_users").insertOne({
    _id: emailId, email: "email@ranrek.example", username: "emailadmin",
    passwordHash: await hash(password, 12), role: "admin", active: true, createdAt: new Date(),
  });
  next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3107"], { env, stdio: "pipe" });
  next.stdout!.on("data", data => { logs += data.toString(); });
  next.stderr!.on("data", data => { logs += data.toString(); });
  for (let i = 0; i < 90; i++) {
    try { if ((await fetch(origin + "/admin/login")).ok) break; } catch {}
    if (next.exitCode !== null) throw new Error(logs);
    if (i === 89) throw new Error("Server readiness timeout: " + logs);
    await pause(500);
  }
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const shot = async (name: string) => { await page.screenshot({ path: path.join(artifacts, name + ".png"), fullPage: true }); };
  async function post(page: Page, action: string, data: unknown) {
    return page.evaluate(async ({ origin, action, data }) => {
      const { csrf } = await (await fetch(origin + "/api/admin/auth/csrf")).json();
      const response = await fetch(origin + "/api/admin/auth/" + action, {
        method: "POST", headers: { "content-type": "application/json", "x-csrf-token": csrf },
        body: JSON.stringify(data),
      });
      return { status: response.status, body: await response.json() };
    }, { origin, action, data });
  }
  async function login(username: string) {
    await page.goto(origin + "/admin/login");
    await page.getByLabel("Username or email").fill(username);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  await page.goto(origin + "/admin");
  assert.equal(new URL(page.url()).pathname, "/admin/login");
  await shot("01-login");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
  await shot("01-login-dark");
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
  await page.setViewportSize({ width: 390, height: 844 }); await shot("01-login-mobile");
  await page.setViewportSize({ width: 1440, height: 1000 });
  const csrfAttack = await page.request.post(origin + "/api/admin/auth/login", { data: { identifier: "owner", password }, headers: { origin: "https://attacker.example" } });
  assert.equal(csrfAttack.status(), 403);
  await login("owner");
  await page.getByRole("heading", { name: "Secure your account" }).waitFor();
  await shot("02-choose-method");
  // Password authentication alone cannot access admin.
  assert.equal((await page.request.get(origin + "/admin", { maxRedirects: 0 })).status(), 307);
  await page.getByRole("button", { name: "Use authenticator app" }).click();
  await page.getByAltText("Scan to set up RanRek authenticator").waitFor();
  await shot("03-totp-setup");
  const pending = await db.collection("auth_challenges").findOne({ userId: (await db.collection("admin_users").findOne({ username: "owner" }))!._id });
  assert.ok(pending?.secret);
  const secret = decrypt(pending.secret);
  await page.getByLabel("Verification code").fill(await generate({ secret }));
  await page.getByRole("button", { name: "Verify and finish setup" }).click();
  await page.waitForURL(origin + "/admin");
  await page.getByRole("heading", { name: "Dashboard", exact: true }).waitFor();
  await shot("05-authenticated");
  const sessionCookie = (await context.cookies()).find(cookie => cookie.name === "ranrek_session")!;
  assert.ok(sessionCookie.httpOnly && sessionCookie.secure && sessionCookie.sameSite === "Strict");
  assert.ok(sessionCookie.expires - Date.now() / 1000 > 28700 && sessionCookie.expires - Date.now() / 1000 <= 28800);
  assert.ok(await db.collection<{ _id: string; expiresAt: Date }>("admin_sessions").findOne({ _id: digest(sessionCookie.value) }));
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.waitForURL(origin + "/admin/login");
  assert.equal(await db.collection<{ _id: string; expiresAt: Date }>("admin_sessions").countDocuments(), 0);
  await login("owner@ranrek.example");
  await page.getByRole("heading", { name: "Verify your identity" }).waitFor();
  await shot("04-totp-verification");
  assert.equal(await page.getByAltText("Scan to set up RanRek authenticator").count(), 0);
  const owner = await db.collection("admin_users").findOne({ username: "owner" });
  // Force a used counter at the current time and check replay rejection.
  await db.collection("admin_users").updateOne({ _id: owner!._id }, { $set: { lastTotpStep: Math.floor(Date.now() / 30000) } });
  assert.equal((await post(page, "verify", { code: await generate({ secret }) })).status, 401);
  await db.collection<{ _id: string; resetAt: Date }>("auth_limits").deleteMany({});
  await db.collection("admin_users").updateOne({ _id: owner!._id }, { $set: { lastTotpStep: -1 } });
  assert.equal((await post(page, "verify", { code: await generate({ secret }) })).status, 200);
  await post(page, "logout", {});
  await login("emailadmin");
  await page.getByRole("heading", { name: "Secure your account" }).waitFor();
  await page.getByRole("button", { name: "Send OTP by email" }).click();
  await page.getByRole("heading", { name: "Check your email" }).waitFor();
  await shot("06-email-otp");
  assert.equal(mail.length, 1);
  const code = mail.at(-1)!.match(/code is (\d{6})/)?.[1];
  assert.ok(code, "local TLS SMTP must receive the OTP");
  assert.equal((await post(page, "method", { method: "email" })).status, 429, "resend cooldown");
  await page.getByLabel("Verification code").fill(code);
  await page.getByRole("button", { name: "Verify and finish setup" }).click();
  await page.waitForURL(origin + "/admin");
  assert.equal((await post(page, "verify", { code })).status, 401, "consumed challenge");
  await post(page, "logout", {});
  await login("email@ranrek.example");
  await page.getByRole("heading", { name: "Check your email" }).waitFor();
  assert.equal(mail.length, 2);
  const secondCode = mail.at(-1)!.match(/code is (\d{6})/)![1];
  await db.collection("auth_challenges").updateMany({ userId: emailId }, { $set: { codeExpiresAt: new Date(0) } });
  assert.equal((await post(page, "verify", { code: secondCode })).status, 401, "expired email code");
  await db.collection<{ _id: string; resetAt: Date }>("auth_limits").deleteMany({});
  for (let i = 0; i < 5; i++) {
    assert.equal((await post(page, "login", { identifier: i % 2 ? "email@ranrek.example" : "emailadmin", password: "incorrect" })).status, 401);
  }
  assert.equal((await post(page, "login", { identifier: "emailadmin", password })).status, 429);
  await page.goto(origin + "/admin/login");
  await page.getByLabel("Username or email").fill("emailadmin");
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("alert").waitFor(); await shot("07-rate-limited");
  assert.equal((await post(page, "login", { identifier: "owner", password })).status, 429, "IP lock covers different accounts");
  // Reset only IP to prove canonical per-account lock survives across IP buckets.
  await db.collection<{ _id: string; resetAt: Date }>("auth_limits").deleteOne({ _id: (await import("../lib/auth/crypto")).keyedHash("password-ip:local") });
  assert.equal((await post(page, "login", { identifier: "email@ranrek.example", password })).status, 429);
  await db.collection<{ _id: string; resetAt: Date }>("auth_limits").updateMany({}, { $set: { resetAt: new Date(0) } });
  assert.equal((await post(page, "login", { identifier: "emailadmin", password })).status, 200);
  await db.collection<{ _id: string; resetAt: Date }>("auth_limits").deleteMany({});
  assert.equal((await post(page, "method", { method: "email" })).status, 200);
  const newest = mail.at(-1)!.match(/code is (\d{6})/)![1];
  for (let i = 0; i < 5; i++) assert.equal((await post(page, "verify", { code: newest === "000000" ? "000001" : "000000" })).status, 401);
  assert.equal((await post(page, "verify", { code: newest })).status, 429);
  await db.collection<{ _id: string; resetAt: Date }>("auth_limits").deleteMany({});
  assert.equal((await post(page, "verify", { code: newest })).status, 200);
  const active = (await context.cookies()).find(cookie => cookie.name === "ranrek_session")!;
  await db.collection<{ _id: string; expiresAt: Date }>("admin_sessions").updateOne({ _id: digest(active.value) }, { $set: { expiresAt: new Date(0) } });
  assert.equal((await page.request.get(origin + "/admin", { maxRedirects: 0 })).status(), 307);
  await db.collection("auth_limits").deleteMany({});
  // All parallel requests share the same browser cookie and CSRF token.
  const { csrf: burstToken } = await (await page.request.get(origin + "/api/admin/auth/csrf")).json();
  const burst = await Promise.all(Array.from({ length: 8 }, async () => {
    const response = await page.request.post(origin + "/api/admin/auth/login", {
      headers: { origin, "x-csrf-token": burstToken },
      data: { identifier: "emailadmin", password: "incorrect" },
    });
    return { status: response.status() };
  }));
  assert.equal(burst.filter(result => result.status === 401).length, 5, "only five concurrent checks allowed");
  assert.equal(burst.filter(result => result.status === 429).length, 3, "concurrent overflow locked");
  await db.collection("auth_limits").deleteMany({});
  assert.equal((await page.request.get(origin + "/api/admin/not-implemented")).status(), 401);
  assert.equal((await post(page, "login", { identifier: "", password: "" })).status, 400);
  await db.collection("admin_users").updateOne({ _id: emailId }, { $set: { active: false } });
  assert.equal((await post(page, "login", { identifier: "emailadmin", password })).status, 401);
  const loginResponse = await page.request.get(origin + "/admin/login");
  assert.equal(loginResponse.headers()["x-frame-options"], "DENY");
  assert.ok(loginResponse.headers()["content-security-policy"]);
  await writeFile(path.join(artifacts, "results.txt"), "PASS: seed idempotence, password gate, TOTP enrollment/login/replay, TLS email enrollment/login/resend/expiry, one-use challenges, CSRF, protected routes, cookie flags/expiry, logout, session expiry, MongoDB IP/account limits and lock expiry, responsive screenshots, security headers.\n");
  console.log("PASS: authentication integration suite. Screenshots: artifacts/auth");
}
main().catch(async error => {
  console.error(error);
  await mkdir(artifacts, { recursive: true });
  await writeFile(path.join(artifacts, "server.log"), logs);
  process.exitCode = 1;
}).finally(async () => {
  await browser?.close();
  next?.kill();
  if (smtp) await new Promise<void>(resolve => smtp!.close(() => resolve()));
  await client?.close();
  await mongo?.stop();
});