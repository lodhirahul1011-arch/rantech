import { z } from "zod";
const copy = (max = 300) => z.string().trim().max(max);
const asset = copy(2048).refine(s => !s || (s.startsWith("/") && !s.startsWith("//") && !/[\s\\]/.test(s)), "Use a same-origin upload or /public-file path.");
const href = copy(2048).refine(s => {
  if (!s || /[\s\\]/.test(s)) return false;
  if (s.startsWith("/") && !s.startsWith("//") || s.startsWith("#")) return true;
  try { return ["https:", "http:", "mailto:", "tel:"].includes(new URL(s).protocol); } catch { return false; }
}, "Use a valid link.");
const metric = z.object({ label: copy(), value: copy(), detail: copy() }).strict();
export const previewSchema = z.object({
  caption: copy(), workspace: copy(), heading: copy(), search: copy(),
  navigation: z.array(copy(100)).max(8), chartTitle: copy(), chartLabels: z.array(copy(40)).max(12),
  chartValues: z.array(z.number().min(0).max(100)).max(12),
  metrics: z.array(metric).max(4), activityTitle: copy(),
  activities: z.array(z.object({ title: copy(), detail: copy(), status: copy() }).strict()).max(4),
  workflowTitle: copy(), workflow: z.array(copy(100)).max(4),
  assistantTitle: copy(), assistantQuestion: copy(), assistantAnswer: copy(1000),
}).strict();
const button = z.object({ label: copy(100).min(1), href, variant: z.enum(["primary", "secondary", "link"]) }).strict();
export const heroFieldsSchema = z.object({
  title: copy().min(1), subtitle: copy(1000), body: copy(4000), image: asset,
  order: z.number().int().min(0), visible: z.boolean(),
  highlights: z.array(copy(150).min(1)).max(4),
  buttons: z.array(button).length(2, "Provide primary and secondary buttons."),
  items: z.array(z.object({
    title: copy().min(1), subtitle: copy(1000), body: copy(1000), image: asset,
    icon: copy(100), link: z.union([href, z.literal("")]), buttons: z.array(button).max(3),
    preview: previewSchema,
  }).strict()).min(1).max(8),
}).strict().refine(v => v.buttons[0]?.variant === "primary" && v.buttons[1]?.variant === "secondary", "The first button must be primary and the second secondary.");
export const homeSaveSchema = z.object({
  revision: z.number().int().min(0), settingsRevision: z.number().int().min(0),
  published: z.boolean(), seoTitle: copy(200), seoDescription: copy(500),
  branding: z.object({ logo: asset, favicon: asset, tagline: copy(500) }).strict(),
  hero: heroFieldsSchema,
  navigation: z.object({ visible: z.boolean(), items: z.array(z.object({ title: copy(80).min(1), link: href }).strict()).min(1).max(12) }).strict(),
  ticker: z.object({ visible: z.boolean(), title: copy(150), button: button }).strict(),
  offers: z.array(z.object({
    id: z.string().regex(/^[a-f0-9]{24}$/).optional(), title: copy().min(1), description: copy(20000),
    bannerText: copy(500), discountPercent: z.number().min(0).max(100), active: z.boolean(),
    startDate: z.string().datetime().nullable(), endDate: z.string().datetime().nullable(),
  }).strict().refine(v => !v.startDate || !v.endDate || new Date(v.endDate) > new Date(v.startDate), "Offer end must be after start.")).max(30),
}).strict();
export type HomeEditorData = z.infer<typeof homeSaveSchema>;
export type HeroFields = HomeEditorData["hero"];
export type PreviewData = z.infer<typeof previewSchema>;