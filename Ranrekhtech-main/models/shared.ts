import { heroPreviewSchema, type HeroPreview } from "./hero-preview";
import mongoose, { Schema, type Model, type Types } from "mongoose";

export interface BaseRecord {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
export const schemaOptions = { timestamps: true, strict: "throw" as const, autoIndex: false };
export const text = (max: number, required = false) => ({ type: String, trim: true, maxlength: max, required, validate: (value: string | null) => value !== null });
export const orderField = { type: Number, required: true, default: 0, min: 0, validate: Number.isInteger };
export const emailField = { ...text(254, true), lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ };

export function isSafeLink(value: string) {
  if (typeof value !== "string") return false;
  if (!value) return true;
  if (/[\u0000-\u0020\\]/.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  if (value.startsWith("#")) return true;
  try { return ["https:", "http:", "mailto:", "tel:"].includes(new URL(value).protocol); } catch { return false; }
}
export function isSafeImage(value: string) {
  if (typeof value !== "string") return false;
  return !value || (isSafeLink(value) && !value.startsWith("#") && !/^(mailto|tel):/i.test(value));
}
export const linkField = { ...text(2048), default: "", validate: { validator: isSafeLink, message: "Use a safe URL or root-relative path." } };
export const imageField = { ...text(2048), default: "", validate: { validator: isSafeImage, message: "Use an HTTP(S) image URL or root-relative path." } };

export interface SectionButton {
  label: string;
  href: string;
  variant: "primary" | "secondary" | "link";
}
export const buttonSchema = new Schema<SectionButton>({
  label: text(100, true),
  href: { ...linkField, required: true },
  variant: { type: String, enum: ["primary", "secondary", "link"], default: "primary" },
}, { _id: false, strict: "throw" });
export interface SectionItem {
  preview?: HeroPreview;
  title?: string;
  subtitle?: string;
  body?: string;
  image?: string;
  icon?: string;
  link?: string;
  buttons: SectionButton[];
}
export const itemSchema = new Schema<SectionItem>({
  preview: { type: heroPreviewSchema, default: undefined },
  title: text(300), subtitle: text(1000), body: text(50000),
  image: imageField, icon: text(100), link: linkField,
  buttons: { type: [buttonSchema], default: [], validate: (value: unknown[]) => value.length <= 10 },
}, { _id: false, strict: "throw" });

export function registeredModel<T>(name: string, schema: Schema<T>, collection: string): Model<T> {
  return (mongoose.models[name] as Model<T> | undefined) ?? mongoose.model<T>(name, schema, collection);
}