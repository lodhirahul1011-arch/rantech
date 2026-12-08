import assert from "node:assert/strict";
import mongoose, { Types } from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { hash } from "bcryptjs";
import {
  PageModel, SectionModel, ServiceModel, OfferModel, PortfolioModel,
  LeadModel, HiringPostModel, SiteSettingsModel, AdminUserModel, AuditLogModel,
} from "../models";
import { registeredModel } from "../models/shared";
import { pageSchema } from "../models/page";
import { encrypt } from "../lib/auth/crypto";

let mongo: MongoMemoryServer | undefined;
async function main() {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri("ranrek_models_test"), { autoIndex: false });
  process.env.AUTH_SECRET = "model-test-only-secret-".repeat(3);
  const allModels = [PageModel, SectionModel, ServiceModel, OfferModel, PortfolioModel, LeadModel, HiringPostModel, SiteSettingsModel, AdminUserModel, AuditLogModel];
  for (const model of allModels) await model.createIndexes();
  assert.equal(registeredModel("Page", pageSchema, "pages"), PageModel, "safe model reuse");

  const page = await PageModel.create({ slug: "Home", title: "Home" });
  assert.equal(page.slug, "home");
  assert.equal(page.published, false);
  assert.equal(page.seoTitle, "");
  assert.ok(page.createdAt instanceof Date && page.updatedAt instanceof Date);
  await assert.rejects(PageModel.create({ slug: "home", title: "Duplicate" }), (error: unknown) => (error as { code?: number }).code === 11000);
  await assert.rejects(async () => new PageModel({ slug: "/bad path", title: "Bad" }).validate());
  await assert.rejects(async () => new PageModel({ slug: "valid", title: "Valid", unexpected: "no" }).validate());

  const section = await SectionModel.create({
    page: page._id, type: "hero", title: "Hello",
    items: [{ title: "Card", image: "/media/image.webp" }],
    buttons: [{ label: "Contact", href: "/contact" }],
  });
  assert.equal(section.visible, true);
  assert.equal(section.order, 0);
  assert.equal(section.buttons[0].variant, "primary");
  assert.equal(section.items[0].buttons.length, 0);
  const populated = await SectionModel.findById(section._id).populate<{ page: { title: string } }>("page");
  assert.equal(populated!.page.title, "Home");
  await assert.rejects(async () => new SectionModel({ type: "hero" }).validate());
  await assert.rejects(async () => new SectionModel({ page: page._id, type: "hero", buttons: [{ label: "Bad", href: "javascript:alert(1)" }] }).validate());
  await assert.rejects(async () => new SectionModel({ page: page._id, type: "hero", image: "//untrusted.example/image.png" }).validate());

  const service = await ServiceModel.create({ name: "Software", description: "Custom applications" });
  assert.equal(service.order, 0);
  await assert.rejects(async () => new ServiceModel({ name: "Invalid", order: 1.5 }).validate());
  await assert.rejects(async () => new ServiceModel({ name: "Invalid", order: -1 }).validate());

  const start = new Date("2026-01-01T00:00:00Z"), end = new Date("2026-02-01T00:00:00Z");
  const offer = await OfferModel.create({ title: "Offer", discountPercent: 15, startDate: start, endDate: end });
  assert.equal(offer.active, false);
  await assert.rejects(async () => new OfferModel({ title: "Bad", discountPercent: 101 }).validate());
  await assert.rejects(async () => new OfferModel({ title: "Bad", startDate: end, endDate: start }).validate());
  await assert.rejects(async () => new OfferModel({ title: "Bad", startDate: start, endDate: start }).validate());

  const portfolio = await PortfolioModel.create({ title: "Project", client: "Clinic", industry: "Healthcare", image: "/project.webp", link: "https://example.com" });
  assert.equal(portfolio.order, 0);
  await assert.rejects(async () => new PortfolioModel({ title: "Bad", link: "data:text/html,unsafe" }).validate());

  const lead = await LeadModel.create({ name: " Alice ", email: "ALICE@EXAMPLE.COM", message: "Hello" });
  assert.equal(lead.name, "Alice");
  assert.equal(lead.email, "alice@example.com");
  assert.equal(lead.status, "new");
  assert.ok(lead.createdAt instanceof Date);
  await assert.rejects(async () => new LeadModel({ name: "Bad", email: "invalid", message: "Hello" }).validate());
  await assert.rejects(async () => new LeadModel({ name: "Bad", email: "ok@example.com", message: "Hello", status: "unknown" }).validate());

  const hiring = await HiringPostModel.create({ title: "Engineer", location: "Remote", type: "Full-time", description: "Role description" });
  assert.equal(hiring.active, false);
  await assert.rejects(async () => new HiringPostModel({ title: "Incomplete" }).validate());

  const settings = await SiteSettingsModel.create({
    companyName: "RanRek Technologies", socialLinks: [{ platform: "LinkedIn", url: "https://linkedin.com/company/example" }],
  });
  assert.equal(settings._id, "global");
  assert.equal(settings.colors.primary, "#0b1a3a");
  await assert.rejects(SiteSettingsModel.create({ companyName: "Duplicate" }), (error: unknown) => (error as { code?: number }).code === 11000);
  await assert.rejects(async () => new SiteSettingsModel({ _id: "other", companyName: "Invalid" }).validate());
  await assert.rejects(async () => new SiteSettingsModel({ companyName: "Invalid", colors: { primary: "invalid" } }).validate());
  await assert.rejects(async () => new SiteSettingsModel({ companyName: "Invalid", socialLinks: [{ platform: "Bad", url: "javascript:alert(1)" }] }).validate());

  const passwordHash = await hash("Model-test-password-2026!", 12);
  const user = await AdminUserModel.create({ email: "ADMIN@EXAMPLE.COM", username: "admin", passwordHash });
  assert.equal(user.role, "admin");
  assert.equal(user.twoFactorEnabled, false);
  const defaultQuery = await AdminUserModel.findById(user._id);
  assert.equal(defaultQuery!.passwordHash, undefined);
  assert.equal((await AdminUserModel.findById(user._id).select("+passwordHash"))!.passwordHash, passwordHash);
  const encrypted = encrypt("JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP");
  user.totpSecret = encrypted; user.mfaMethod = "totp"; user.twoFactorEnabled = true;
  await user.save();
  assert.equal((await AdminUserModel.findById(user._id))!.totpSecret, undefined);
  assert.ok(!JSON.stringify(user).includes(passwordHash) && !JSON.stringify(user).includes(encrypted));
  const withoutSecrets = await AdminUserModel.findById(user._id);
  withoutSecrets!.email = "changed@example.com";
  await withoutSecrets!.save(); // Saving unrelated fields must not require re-selecting a hidden secret.
  await assert.rejects(async () => new AdminUserModel({ email: "x@example.com", username: "invalid", passwordHash: "plaintext" }).validate());
  await assert.rejects(async () => new AdminUserModel({ email: "x@example.com", username: "invalid", passwordHash, twoFactorEnabled: true }).validate());
  await assert.rejects(async () => new AdminUserModel({ email: "x@example.com", username: "invalid", passwordHash, twoFactorEnabled: true, mfaMethod: "totp" }).validate());
  const emailUser = await AdminUserModel.create({ email: "email@example.com", username: "emailuser", passwordHash, twoFactorEnabled: true, mfaMethod: "email" });
  assert.equal(emailUser.totpSecret, undefined);
  await assert.rejects(AdminUserModel.create({ email: emailUser.email, username: "duplicate", passwordHash }), (error: unknown) => (error as { code?: number }).code === 11000);
  await assert.rejects(async () => new AdminUserModel({ email: "x@example.com", username: "invalid", passwordHash, role: "owner" }).validate());

  const audit = await AuditLogModel.create({ user: user._id, action: "create", target: "Page:" + page._id.toHexString() });
  assert.ok(audit.createdAt instanceof Date);
  const auditUser = await AuditLogModel.findById(audit._id).populate<{ user: { email: string } }>("user");
  assert.equal(auditUser!.user.email, "changed@example.com");
  audit.action = "tampered";
  await assert.rejects(audit.save(), /immutable/);
  assert.equal((await AuditLogModel.findById(audit._id))!.action, "create");
  await assert.rejects(async () => new AuditLogModel({ user: new Types.ObjectId(), action: "missing-target" }).validate());
  assert.ok((await LeadModel.collection.indexes()).some(index => index.name === "status_1_createdAt_-1"));
  assert.ok((await SectionModel.collection.indexes()).some(index => index.name === "page_1_visible_1_order_1"));
  console.log("PASS: all 10 models persisted and validated; references, indexes, uniqueness, singleton settings, date ranges, nested fields, defaults, unsafe URLs, secret selection/redaction and email/TOTP compatibility.");
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});