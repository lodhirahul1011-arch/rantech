import { Schema } from "mongoose";
import { emailField, imageField, linkField, registeredModel, schemaOptions, text } from "./shared";
export interface SocialLink { platform: string; url: string }
export interface SiteColors {
  primary: string; secondary: string; accent: string; background: string; text: string; muted: string;
}
export interface SiteSettings {
  _id: string;
  favicon?: string;
  logo: string; companyName: string; tagline: string; email: string; phone: string;
  address: string; whatsapp: string; socialLinks: SocialLink[]; colors: SiteColors;
  createdAt: Date; updatedAt: Date;
}
const hex = (value: string) => ({ type: String, default: value, match: /^#(?:[a-f\d]{3}|[a-f\d]{6}|[a-f\d]{8})$/i });
const colorsSchema = new Schema<SiteColors>({
  primary: hex("#0b1a3a"), secondary: hex("#1565e0"), accent: hex("#2fb4f5"),
  background: hex("#ffffff"), text: hex("#0b1a3a"), muted: hex("#c9d6f0"),
}, { _id: false, strict: "throw" });
const socialLinkSchema = new Schema<SocialLink>({
  platform: text(80, true),
  url: { ...linkField, required: true, validate: (value: string) => { try { return ["https:", "http:"].includes(new URL(value).protocol); } catch { return false; } } },
}, { _id: false, strict: "throw" });
export const siteSettingsSchema = new Schema<SiteSettings>({
  _id: { type: String, required: true, enum: ["global"], default: "global", immutable: true },
  favicon: { ...imageField, default: "/favicon.ico" },
  logo: imageField, companyName: text(200, true), tagline: { ...text(500), default: "" },
  email: { ...emailField, required: false, default: "", match: /^(?:$|[^\s@]+@[^\s@]+\.[^\s@]+)$/ },
  phone: { ...text(50), default: "" }, address: { ...text(2000), default: "" }, whatsapp: { ...text(200), default: "" },
  socialLinks: { type: [socialLinkSchema], default: [], validate: (value: unknown[]) => value.length <= 30 },
  colors: { type: colorsSchema, required: true, default: () => ({}) },
}, schemaOptions);
export const SiteSettingsModel = registeredModel("SiteSettings", siteSettingsSchema, "site_settings");