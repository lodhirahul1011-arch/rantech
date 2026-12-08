import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import { MongoClient, ObjectId } from "mongodb";
import { chromium, expect, type Browser, type BrowserContext } from "@playwright/test";
import sharp from "sharp";
import { digest, token, keyedHash } from "../lib/auth/crypto";

const origin = "http://localhost:3109";
const artifacts = path.resolve("artifacts/admin-content");
let mongo: MongoMemoryReplSet | undefined, client: MongoClient | undefined, next: ChildProcess | undefined, browser: Browser | undefined;
let logs = "";
async function main() {
  await mkdir(artifacts, { recursive: true });
  mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const uri = mongo.getUri("ranrek_content_test");
  client = await MongoClient.connect(uri);
  const db = client.db();
  process.env.AUTH_SECRET = "content-isolated-test-secret-".repeat(3);
  for (const name of ["services", "site_settings", "admin_revisions", "audit_logs", "media_assets"]) await db.createCollection(name);
  const userId = new ObjectId(), otherId = new ObjectId();
  const raw = token(), otherRaw = token();
  await db.collection("admin_users").insertMany([
    { _id: userId, email: "owner@ranrek.example", username: "owner", active: true, role: "super-admin", mfaMethod: "email", twoFactorEnabled: true },
    { _id: otherId, email: "admin@ranrek.example", username: "editor", active: true, role: "admin", mfaMethod: "email", twoFactorEnabled: true },
  ]);
  await db.collection<{ _id: string; userId: ObjectId; expiresAt: Date }>("admin_sessions").insertMany([
    { _id: digest(raw), userId, expiresAt: new Date(Date.now() + 3600000) },
    { _id: digest(otherRaw), userId: otherId, expiresAt: new Date(Date.now() + 3600000) },
  ]);
  next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3109"], {
    env: { ...process.env, MONGODB_URI: uri, AUTH_SECRET: process.env.AUTH_SECRET, NEXT_PUBLIC_SITE_URL: origin },
    stdio: "pipe",
  });
  next.stdout!.on("data", data => { logs += data.toString(); });
  next.stderr!.on("data", data => { logs += data.toString(); });
  for (let i = 0; i < 90; i++) {
    try { if ((await fetch(origin + "/admin/login")).ok) break; } catch {}
    if (next.exitCode !== null || i === 89) throw new Error(logs || "Server readiness timeout");
    await pause(500);
  }
  browser = await chromium.launch({ headless: true });
  async function context(session?: string) {
    const ctx = await browser!.newContext({ viewport: { width: 1440, height: 1050 }, colorScheme: "light" });
    if (session) await ctx.addCookies([{ name: "ranrek_session", value: session, url: origin, httpOnly: true, secure: true, sameSite: "Strict" }]);
    return ctx;
  }
  const owner = await context(raw), editor = await context(otherRaw), anonymous = await context();
  const page = await owner.newPage();
  async function csrf(ctx: BrowserContext) { return (await (await ctx.request.get(origin + "/api/admin/auth/csrf")).json()).csrf as string; }
  async function request(ctx: BrowserContext, route: string, method: string, data: unknown) {
    return ctx.request.fetch(origin + route, { method, headers: {
      origin, "content-type": "application/json", "x-csrf-token": await csrf(ctx),
    }, data });
  }
  assert.equal((await anonymous.request.get(origin + "/api/admin/settings")).status(), 401);
  assert.equal((await anonymous.request.post(origin + "/api/admin/services", { data: {} })).status(), 401);
  assert.equal((await owner.request.put(origin + "/api/admin/settings", { headers: { origin: "https://attacker.example" }, data: {} })).status(), 403);

  await page.goto(origin + "/admin/settings");
  await expect(page.getByRole("heading", { name: "Site Settings", exact: true })).toBeVisible();
  await page.getByLabel("Company name", { exact: true }).fill("RanRek Technologies");
  await page.getByLabel("Tagline", { exact: true }).fill("Rooted in Values. Driven by Technology.");
  await page.getByLabel("Contact email", { exact: true }).fill("hello@ranrek.example");
  await page.getByLabel("Phone number", { exact: true }).fill("+91 98765 43210");
  await page.getByLabel("Address", { exact: true }).fill("India");
  await page.getByLabel("WhatsApp number", { exact: false }).fill("+919876543210");
  await page.getByRole("button", { name: "Add social link", exact: true }).click();
  await page.getByLabel("Platform 1", { exact: true }).fill("LinkedIn");
  await page.getByLabel("URL 1", { exact: true }).fill("https://linkedin.com/company/ranrek");
  const image = await sharp({ create: { width: 300, height: 100, channels: 4, background: "#1565e0" } }).png().toBuffer();
  await page.getByLabel("Upload logo", { exact: true }).setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: image });
  await expect(page.getByRole("status")).toContainText("Logo uploaded.");
  await expect(page.getByAltText("Company logo preview")).toBeVisible();
  const uploaded = await db.collection("media_assets").findOne({});
  assert.ok(uploaded && uploaded.contentType === "image/webp");
  const logoURL = "/api/media/" + uploaded._id.toHexString();
  assert.equal((await anonymous.request.get(origin + logoURL)).status(), 404, "unpublished upload stays private");
  await page.getByRole("button", { name: "Save settings", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Site settings saved.");
  const saved = await db.collection<{ _id: string; companyName: string; logo: string; socialLinks: unknown[] }>("site_settings").findOne({ _id: "global" });
  assert.equal(saved?.companyName, "RanRek Technologies"); assert.equal(saved.logo, logoURL); assert.equal(saved.socialLinks.length, 1);
  const publishedImage = await anonymous.request.get(origin + logoURL);
  assert.equal(publishedImage.status(), 200);
  assert.equal(publishedImage.headers()["content-type"], "image/webp");
  assert.equal((await sharp(await publishedImage.body()).metadata()).format, "webp");
  assert.equal(await db.collection("audit_logs").countDocuments({ action: "settings.update", user: userId }), 1);
  assert.equal(await db.collection("audit_logs").countDocuments({ action: "media.logo-upload", user: userId }), 1);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.getByRole("heading", { name: "Site Settings", exact: true })).toBeVisible();
  await page.screenshot({ path: path.join(artifacts, "01-settings-desktop.png"), fullPage: true });
  await page.reload();
  await expect(page.getByLabel("Company name", { exact: true })).toHaveValue("RanRek Technologies");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("heading", { name: "Site Settings", exact: true })).toBeVisible();
  await expect(page.getByLabel("Company name", { exact: true })).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "settings has no horizontal overflow");
  await page.screenshot({ path: path.join(artifacts, "02-settings-mobile.png"), fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1050 });

  const settingsSnapshot = await (await editor.request.get(origin + "/api/admin/settings")).json();
  assert.equal((await request(editor, "/api/admin/settings", "PUT", { ...settingsSnapshot.settings, tagline: "Updated", revision: settingsSnapshot.revision })).status(), 200);
  assert.equal((await request(owner, "/api/admin/settings", "PUT", { ...settingsSnapshot.settings, tagline: "Stale", revision: settingsSnapshot.revision })).status(), 409);
  assert.equal(await db.collection("audit_logs").countDocuments({ action: "settings.update" }), 2, "stale save creates no audit");
  assert.equal((await request(owner, "/api/admin/settings", "PUT", { ...settingsSnapshot.settings, companyName: "", revision: 2 })).status(), 400);
  assert.equal((await request(owner, "/api/admin/settings", "PUT", { ...settingsSnapshot.settings, socialLinks: [{ platform: "Unsafe", url: "javascript:alert(1)" }], revision: 2 })).status(), 400);

  for (const file of [
    { name: "fake.png", mimeType: "image/png", buffer: Buffer.from("<svg onload='alert(1)'></svg>") },
    { name: "logo.svg", mimeType: "image/svg+xml", buffer: Buffer.from("<svg/>") },
    { name: "large.png", mimeType: "image/png", buffer: Buffer.alloc(2097153) },
    { name: "wide.png", mimeType: "image/png", buffer: await sharp({ create: { width: 4097, height: 1, channels: 3, background: "#ffffff" } }).png().toBuffer() },
  ]) {
    const response = await owner.request.post(origin + "/api/admin/media/logo", {
      headers: { origin, "x-csrf-token": await csrf(owner) }, multipart: { file: { name: file.name, mimeType: file.mimeType, buffer: file.buffer } },
    });
    assert.ok([400, 413].includes(response.status()), "reject invalid logo: " + await response.text());
  }
  assert.equal(await db.collection("media_assets").countDocuments(), 1, "rejected images are not stored");

  await page.goto(origin + "/admin/services");
  await expect(page.getByRole("heading", { name: "No services yet" })).toBeVisible();
  async function addService(name: string) {
    await page.getByRole("button", { name: "Add service", exact: true }).click();
    await page.getByLabel("Service name", { exact: true }).fill(name);
    await page.getByLabel("Icon identifier", { exact: true }).fill("code");
    await page.getByLabel("Description", { exact: true }).fill(name + " description");
    await page.getByRole("button", { name: "Create service", exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("Service added.");
  }
  await addService("Software Development");
  await addService("Digital Marketing");
  await page.getByRole("button", { name: "Edit Software Development", exact: true }).click();
  await page.getByLabel("Service name", { exact: true }).fill("IT Services");
  await page.getByRole("button", { name: "Save service", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Service saved.");
  await page.getByRole("button", { name: "Move Digital Marketing up", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Service order saved.");
  await expect(page.locator("ol > li h3")).toHaveText(["Digital Marketing", "IT Services"]);
  await page.getByRole("button", { name: "Drag Digital Marketing to reorder" }).dragTo(page.locator("ol > li").nth(1));
  await expect(page.locator("ol > li h3")).toHaveText(["IT Services", "Digital Marketing"]);
  await page.screenshot({ path: path.join(artifacts, "03-services-desktop.png"), fullPage: true });
  await page.reload();
  await expect(page.locator("ol > li h3")).toHaveText(["IT Services", "Digital Marketing"]);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("heading", { name: "Services", exact: true })).toBeVisible();
  await expect(page.locator("ol > li h3")).toHaveText(["IT Services", "Digital Marketing"]);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "services has no horizontal overflow");
  await page.screenshot({ path: path.join(artifacts, "04-services-mobile.png"), fullPage: true });
  await page.getByRole("button", { name: "Delete Digital Marketing", exact: true }).click();
  await page.getByRole("button", { name: "Keep service", exact: true }).click();
  assert.equal(await db.collection("services").countDocuments(), 2);
  await page.getByRole("button", { name: "Delete Digital Marketing", exact: true }).click();
  await page.getByRole("button", { name: "Confirm delete", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("Service deleted.");
  assert.equal(await db.collection("services").countDocuments(), 1);
  assert.equal(await db.collection("audit_logs").countDocuments({ action: "services.create" }), 2);
  assert.equal(await db.collection("audit_logs").countDocuments({ action: "services.update" }), 1);
  assert.equal(await db.collection("audit_logs").countDocuments({ action: "services.reorder" }), 2);
  assert.equal(await db.collection("audit_logs").countDocuments({ action: "services.delete" }), 1);
  const list = await (await owner.request.get(origin + "/api/admin/services")).json();
  assert.equal((await request(owner, "/api/admin/services/reorder", "POST", { revision: list.revision, ids: [] })).status(), 409);
  assert.equal((await request(owner, "/api/admin/services/reorder", "POST", { revision: list.revision, ids: [list.services[0].id, list.services[0].id] })).status(), 400);
  assert.equal((await request(owner, "/api/admin/services/not-valid", "PUT", { revision: list.revision, name: "Bad", icon: "", description: "" })).status(), 400);
  assert.equal((await request(owner, "/api/admin/services", "POST", { revision: list.revision, name: "Bad", icon: "<script>", description: "" })).status(), 400);

  // Two admins saving the same list revision: exactly one change is committed.
  const race = await Promise.all([
    request(owner, "/api/admin/services", "POST", { revision: list.revision, name: "Owner addition", icon: "", description: "" }),
    request(editor, "/api/admin/services", "POST", { revision: list.revision, name: "Editor addition", icon: "", description: "" }),
  ]);
  assert.deepEqual(race.map(response => response.status()).sort(), [201, 409]);
  const beforeCount = await db.collection("services").countDocuments();
  const beforeLogs = await db.collection("audit_logs").countDocuments();
  const beforeRevision = await db.collection<{ _id: string; version: number }>("admin_revisions").findOne({ _id: "services" });
  // Force audit insertion failure: the service and revision must roll back with it.
  await db.command({ collMod: "audit_logs", validator: { $jsonSchema: { required: ["forcedFailure"] } }, validationLevel: "strict" });
  const failed = await request(owner, "/api/admin/services", "POST", { revision: beforeRevision!.version, name: "Must roll back", icon: "", description: "" });
  assert.equal(failed.status(), 503);
  const settingsBeforeRollback = await (await owner.request.get(origin + "/api/admin/settings")).json();
  const settingsFailed = await request(owner, "/api/admin/settings", "PUT", { ...settingsBeforeRollback.settings, tagline: "Must roll back", revision: settingsBeforeRollback.revision });
  assert.equal(settingsFailed.status(), 503);
  const settingsAfterRollback = await (await owner.request.get(origin + "/api/admin/settings")).json();
  assert.deepEqual(settingsAfterRollback, settingsBeforeRollback);
  const uploadFailed = await owner.request.post(origin + "/api/admin/media/logo", {
    headers: { origin, "x-csrf-token": await csrf(owner) },
    multipart: { file: { name: "rollback.png", mimeType: "image/png", buffer: image } },
  });
  assert.equal(uploadFailed.status(), 503);
  assert.equal(await db.collection("media_assets").countDocuments(), 1);
  await db.command({ collMod: "audit_logs", validator: {}, validationLevel: "off" });
  assert.equal(await db.collection("services").countDocuments(), beforeCount);
  assert.equal(await db.collection("audit_logs").countDocuments(), beforeLogs);
  assert.equal((await db.collection<{ _id: string; version: number }>("admin_revisions").findOne({ _id: "services" }))!.version, beforeRevision!.version);

  await db.collection("admin_users").updateOne({ _id: otherId }, { $set: { active: false } });
  assert.equal((await editor.request.get(origin + "/api/admin/services")).status(), 401);
  await db.collection<{ _id: string }>("auth_limits").updateOne({ _id: keyedHash("admin-api-user:" + userId.toHexString()) }, {
    $set: { count: 120, resetAt: new Date(Date.now() + 60000), expiresAt: new Date(Date.now() + 120000) },
  }, { upsert: true });
  assert.equal((await owner.request.get(origin + "/api/admin/services")).status(), 429);
  assert.ok(!logs.includes("unstable value") && !logs.includes("Unhandled"), logs);
  await writeFile(path.join(artifacts, "results.txt"), "PASS: settings persistence/reload, social links, MongoDB logo upload/publication, MIME/size/dimension checks, service create/edit/delete/drag/button reorder, audit actor/actions, concurrent-edit protection, atomic rollback on audit failure, validation, CSRF, session/role enforcement, API rate limit, responsive screenshots.\n");
  console.log("PASS: admin content integration suite. Screenshots: artifacts/admin-content");
}
main().catch(async error => {
  console.error(error);
  await mkdir(artifacts, { recursive: true });
  await writeFile(path.join(artifacts, "server.log"), logs);
  process.exitCode = 1;
}).finally(async () => {
  await browser?.close(); next?.kill(); await client?.close(); await mongo?.stop();
});