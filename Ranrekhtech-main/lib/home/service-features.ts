import { z } from "zod";
const safeLink = z.string().trim().max(2048).refine(value => {
  if (!value || /[\s\\]/.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//") || value.startsWith("#")) return true;
  try { return ["https:", "http:", "mailto:", "tel:"].includes(new URL(value).protocol); } catch { return false; }
}, "Use a safe link.");
export const serviceFeatureGroupsSchema = z.array(z.object({
  name: z.string().trim().min(1).max(150),
  features: z.array(z.object({
    title: z.string().trim().min(1).max(150), subtitle: z.string().trim().max(200), body: z.string().trim().min(1).max(2000),
    image: z.string().trim().max(2048).refine(v => !v || v.startsWith("/") && !v.startsWith("//") && !/[\s\\]/.test(v), "Upload an image or use a public file path."),
    imageAlt: z.string().trim().max(300),
    buttons: z.array(z.object({ label: z.string().trim().min(1).max(100), href: safeLink, variant: z.enum(["primary", "secondary", "link"]) }).strict()).max(2),
  }).strict()).length(9, "Each service needs exactly nine features."),
}).strict()).min(1).max(8);
export type ServiceFeatureGroups = z.infer<typeof serviceFeatureGroupsSchema>;
