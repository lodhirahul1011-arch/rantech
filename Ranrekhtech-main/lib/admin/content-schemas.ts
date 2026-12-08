import { z } from "zod";
const httpURL = z.string().trim().max(2048).url().refine(value => ["http:", "https:"].includes(new URL(value).protocol), "Use an HTTP or HTTPS URL.");
export const settingsFieldsSchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required.").max(200),
  tagline: z.string().trim().max(500),
  logo: z.string().trim().max(2048),
  email: z.union([z.email().max(254), z.literal("")]),
  phone: z.string().trim().max(50),
  address: z.string().trim().max(2000),
  whatsapp: z.string().trim().regex(/^(?:\+?[1-9]\d{6,14})?$/, "Use an international WhatsApp number, e.g. +919876543210."),
  socialLinks: z.array(z.object({ platform: z.string().trim().min(1).max(80), url: httpURL }).strict()).max(30),
}).strict();
export const settingsSaveSchema = settingsFieldsSchema.extend({ revision: z.number().int().min(0) }).strict();
export type SettingsFields = z.infer<typeof settingsFieldsSchema>;
export const serviceFieldsSchema = z.object({
  name: z.string().trim().min(1, "Service name is required.").max(200),
  description: z.string().trim().max(20000),
  icon: z.string().trim().max(100).regex(/^[a-z0-9-]*$/, "Use an icon identifier with lowercase letters, digits and hyphens."),
}).strict();
export type ServiceFields = z.infer<typeof serviceFieldsSchema>;
export interface ServiceRow extends ServiceFields { id: string; order: number }
export interface ServiceList { services: ServiceRow[]; revision: number }
export interface SettingsData { settings: SettingsFields; revision: number }
export const serviceSaveSchema = serviceFieldsSchema.extend({ revision: z.number().int().min(0) }).strict();
export const idSchema = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid record ID.");
export const revisionSchema = z.object({ revision: z.number().int().min(0) }).strict();
export const reorderSchema = revisionSchema.extend({
  ids: z.array(idSchema).max(1000).refine(ids => new Set(ids).size === ids.length, "Each service must appear once."),
}).strict();
export const logoFileSchema = z.instanceof(File).refine(file => file.size > 0 && file.size <= 2097152, "Choose an image up to 2 MB.")
  .refine(file => ["image/png", "image/jpeg", "image/webp"].includes(file.type), "Use PNG, JPEG or WebP.");