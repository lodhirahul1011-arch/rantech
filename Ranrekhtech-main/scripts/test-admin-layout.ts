import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import { MongoClient, ObjectId } from "mongodb";
import { chromium, expect, type Browser } from "@playwright/test";
import { digest, token } from "../lib/auth/crypto";

const origin = "http://localhost:3108";
const artifacts = path.resolve("artifacts/admin-layout");
let mongo: MongoMemoryReplSet | undefined;
let client: MongoClient | undefined;
let next: ChildProcess | undefined;
let browser: Browser | undefined;
let logs = "";
async function main() {
  await mkdir(artifacts, { recursive: true });
  mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const uri = mongo.getUri("ranrek_layout_test");
  client = await MongoClient.connect(uri);
  const db = client.db();
  const userId = new ObjectId();
  const raw = token();
  await db.collection("admin_users").insertOne({
    _id: userId, email: "layout@ranrek.example", username: "ranrek_owner", role: "super-admin",
    active: true, mfaMethod: "email", createdAt: new Date(),
  });
  await db.collection<{ _id: string; userId: ObjectId; expiresAt: Date }>("admin_sessions").insertOne({
    _id: digest(raw), userId, expiresAt: new Date(Date.now() + 3600000),
  });
  const now = new Date();
  const shifted = new Date(now.getTime() + 19800000);
  const midnight = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) - 19800000;
  await db.collection("leads").insertMany([
    { createdAt: new Date(midnight - 1) }, { createdAt: new Date(midnight) },
    { createdAt: now }, { createdAt: new Date(midnight + 86400000) },
  ]);
  const publishedPage = new ObjectId(), draftPage = new ObjectId();
  await db.collection("pages").insertMany([
    { _id: publishedPage, slug: "home", title: "Home", published: true },
    { _id: draftPage, slug: "draft", title: "Draft", published: false },
  ]);
  await db.collection("sections").insertMany([
    { page: publishedPage, visible: true }, { page: publishedPage, visible: true },
    { page: publishedPage, visible: false }, { page: draftPage, visible: true },
  ]);
  await db.collection("offers").insertMany([
    { active: true }, { active: true, startDate: new Date(now.getTime() - 60000), endDate: new Date(now.getTime() + 3600000) },
    { active: true, endDate: new Date(now.getTime() - 1000) },
    { active: true, startDate: new Date(now.getTime() + 3600000) },
    { active: false }, { active: false },
  ]);
  next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3108"], {
    env: { ...process.env, MONGODB_URI: uri, AUTH_SECRET: "layout-isolated-test-secret-".repeat(3), NEXT_PUBLIC_SITE_URL: origin },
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
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: "light" });
  await context.addCookies([{ name: "ranrek_session", value: raw, url: origin, secure: true, httpOnly: true, sameSite: "Strict" }]);
  const page = await context.newPage();
  const screenshot = (name: string) => page.screenshot({ path: path.join(artifacts, name + ".png"), fullPage: true });
  await page.goto(origin + "/admin");
  await expect(page.getByRole("heading", { name: "Dashboard", exact: true })).toBeVisible();
  const labels = ["Total leads", "New leads today", "Published sections", "Active offers"];
  for (const [i, label] of labels.entries()) {
    const card = page.locator("dl > div").filter({ has: page.getByText(label, { exact: true }) });
    await expect(card.locator("dd").first()).toHaveText(i === 0 ? "4" : "2");
  }
  await expect(page.getByText("ranrek_owner", { exact: true })).toBeVisible();
  const nav = page.getByRole("navigation", { name: "Admin navigation" });
  const names = ["Dashboard", "Pages", "Sections", "Services", "Offers", "Portfolio", "Leads", "Hiring", "Media", "Settings", "Users and Security"];
  for (const name of names) await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Dashboard", exact: true })).toHaveAttribute("aria-current", "page");
  await screenshot("01-desktop-light");
  await page.getByRole("button", { name: "dark", exact: true }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await screenshot("02-desktop-dark");
  await page.getByRole("button", { name: "light", exact: true }).click();
  for (const name of names.slice(1)) {
    await nav.getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { name: name === "Settings" ? "Site Settings" : name, exact: true })).toBeVisible();
    await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute("aria-current", "page");
    if (!["Settings", "Services", "Sections", "Pages"].includes(name)) await expect(page.getByRole("heading", { name: "This area is not available yet" })).toBeVisible();
  }
  await page.goto(origin + "/admin");
  await page.setViewportSize({ width: 390, height: 844 });
  const opener = page.getByRole("button", { name: "Open navigation" });
  await expect(opener).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Admin sidebar" })).toBeHidden();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no horizontal overflow");
  await screenshot("03-mobile-dashboard");
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Admin menu" });
  await expect(dialog).toBeVisible();
  await expect(opener).toHaveAttribute("aria-expanded", "true");
  await page.screenshot({ path: path.join(artifacts, "04-mobile-navigation.png"), fullPage: false });
  // Native modal traps tab focus inside the drawer.
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press("Tab");
    assert.ok(await page.evaluate(() => document.querySelector("dialog")?.contains(document.activeElement)));
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden(); await expect(opener).toBeFocused();
  await opener.click();
  await dialog.getByRole("link", { name: "Leads", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Leads", exact: true })).toBeVisible();
  await expect(dialog).toBeHidden();
  await opener.click();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(dialog).toBeHidden();
  await expect(nav.getByRole("link", { name: "Leads", exact: true })).toBeVisible();
  await db.collection("leads").deleteMany({});
  await db.collection("sections").deleteMany({});
  await db.collection("offers").deleteMany({});
  await page.goto(origin + "/admin");
  await expect(page.locator("dl > div > dd:first-of-type")).toHaveText(["0", "0", "0", "0"]);
  await screenshot("05-empty-dashboard");
  await page.goto(origin + "/admin/login");
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Admin sidebar" })).toHaveCount(0);
  await page.goto(origin + "/admin");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.waitForURL(origin + "/admin/login");
  await page.goto(origin + "/admin");
  await page.waitForURL(origin + "/admin/login");
  assert.ok(!logs.includes("Error:"), "server log must not contain rendering errors: " + logs);
  await writeFile(path.join(artifacts, "results.txt"), "PASS: real MongoDB counts, IST date boundaries, offer schedules/visibility, empty collections, all navigation links/active states, light/dark, mobile no overflow, modal keyboard/focus/Escape, resize dismissal, login separation, logout and protected routes.\n");
  console.log("PASS: admin layout integration suite. Screenshots: artifacts/admin-layout");
}
main().catch(async error => {
  console.error(error);
  await mkdir(artifacts, { recursive: true });
  await writeFile(path.join(artifacts, "server.log"), logs);
  process.exitCode = 1;
}).finally(async () => {
  await browser?.close();
  next?.kill();
  await client?.close();
  await mongo?.stop();
});