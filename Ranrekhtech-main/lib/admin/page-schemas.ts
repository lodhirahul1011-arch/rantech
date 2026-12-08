import { serviceFeatureGroupsSchema } from "@/lib/home/service-features";
import { comparisonSchema } from "@/lib/home/comparison";
import { youtubeId } from "@/lib/home/youtube";
import { z } from "zod";
import { previewSchema } from "@/lib/home/schemas";
export const pageSlugSchema = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = (max: number) => z.string().trim().max(max);
const link = text(2048).refine(value => {
  if (!value) return true;
  if (/[\s\\]/.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//") || value.startsWith("#")) return true;
  try { return ["https:", "http:", "mailto:", "tel:"].includes(new URL(value).protocol); } catch { return false; }
}, "Enter a safe link.");
const image = text(2048).refine(value => !value || (value.startsWith("/") && !value.startsWith("//") && !/[\s\\]/.test(value)), "Upload an image or use a /public-file path.");
const button = z.object({ label: text(100).min(1), href: link.refine(Boolean, "A link is required."), variant: z.enum(["primary", "secondary", "link"]) }).strict();
const item = z.object({
  title: text(300), subtitle: text(1000), body: text(50000), image, icon: text(100), link,
  buttons: z.array(button).max(10), preview: previewSchema.optional(),
}).strict();
export const pageFieldsSchema = z.object({
  title: text(300).min(1, "Page title is required."), seoTitle: text(200),
  seoDescription: text(500), published: z.boolean(),
}).strict();
export const createPageSchema = pageFieldsSchema.extend({ slug: pageSlugSchema }).strict();
export const sectionFieldsSchema = z.object({
  type: text(80).regex(/^[a-z][a-z0-9-]*$/, "Use a lowercase section type."),
  title: text(300), subtitle: text(1000), body: text(100000), image, visible: z.boolean(),
  buttons: z.array(button).max(10), items: z.array(item).max(200),
  highlights: z.array(text(150)).max(4),
  comparison: comparisonSchema.optional(),
  featureGroups: serviceFeatureGroupsSchema.optional(),
  mediaMode: z.enum(["image", "video"]).optional(),
}).strict().superRefine((section, context) => {
  if (["faq", "blog-preview", "footer"].includes(section.type)) {
    if (section.type === "footer" && (section.items.length !== 4 || section.highlights.length !== 4)) context.addIssue({ code: "custom", path: ["items"], message: "Footer needs four columns and four contact labels." });
    if (section.type !== "footer" && (!section.highlights[0] || !section.buttons[0]?.label)) context.addIssue({ code: "custom", path: ["highlights"], message: "Provide the section labels and Show more label." });
    if (section.type === "blog-preview" && (!section.highlights[1] || !section.highlights[2] || !section.highlights[3])) context.addIssue({ code: "custom", path: ["highlights"], message: "Provide Read article, Close and Show fewer labels." });
    if (section.type === "faq" && !section.highlights[1]) context.addIssue({ code: "custom", path: ["highlights"], message: "Provide the Show fewer questions label." });
    section.items.forEach((item, index) => {
      if (!item.title || section.type !== "footer" && !item.body) context.addIssue({ code: "custom", path: ["items", index], message: "Provide a title and content for each entry." });
      if (section.type === "blog-preview" && (!/^\d{4}-\d{2}-\d{2}$/.test(item.subtitle) || !Number.isFinite(Date.parse(item.subtitle)) || new Date(item.subtitle).toISOString().slice(0, 10) !== item.subtitle)) context.addIssue({ code: "custom", path: ["items", index, "subtitle"], message: "Enter a valid article date." });
    });
  }
  if (section.type === "service-features" && !section.featureGroups) context.addIssue({ code: "custom", path: ["featureGroups"], message: "Add service groups with nine features each." });
  if (section.type === "service-showcase") {
    if (section.items.length < 1 || section.items.length > 8) context.addIssue({ code: "custom", path: ["items"], message: "Add between one and eight showcase services." });
    section.items.forEach((item, index) => { if (!item.title || !item.subtitle || !item.body || !item.preview || item.buttons.length > 2) context.addIssue({ code: "custom", path: ["items", index], message: "Each service needs a name, headline, description, preview and up to two buttons." }); });
  }
  if (section.type === "comparison" && !section.comparison) context.addIssue({ code: "custom", path: ["comparison"], message: "Add the comparison columns and rows." });
  if (section.type !== "testimonials") return;
  if (section.buttons[0] && !youtubeId(section.buttons[0].href)) context.addIssue({ code: "custom", path: ["buttons", 0, "href"], message: "Enter a valid HTTPS YouTube video link." });
  if (!section.highlights[1] || !section.highlights[2]) context.addIssue({ code: "custom", path: ["highlights"], message: "Read more and Close labels are required." });
  if (section.mediaMode === "video" && !section.items.length) context.addIssue({ code: "custom", path: ["items"], message: "Add at least one video success story." });
  section.items.forEach((item, index) => {
    if (!item.title || !item.body) context.addIssue({ code: "custom", path: ["items", index], message: "Each testimonial needs a customer name and full review." });
    if ((item.link || section.mediaMode === "video") && !youtubeId(item.link)) context.addIssue({ code: "custom", path: ["items", index, "link"], message: "Enter a valid HTTPS YouTube link for each video story." });
  });
});
const id = z.string().regex(/^[a-f0-9]{24}$/i);
const revision = z.number().int().min(0);
export const sectionMutationSchema = z.discriminatedUnion("operation", [
  z.object({ operation: z.literal("save"), revision, id: id.optional(), section: sectionFieldsSchema }).strict(),
  z.object({ operation: z.literal("delete"), revision, id }).strict(),
  z.object({ operation: z.literal("layout"), revision, ids: z.array(id).max(200).refine(ids => new Set(ids).size === ids.length, "Duplicate section IDs.") }).strict(),
  z.object({ operation: z.literal("reorder"), revision, ids: z.array(id).max(200).refine(ids => new Set(ids).size === ids.length, "Duplicate section IDs.") }).strict(),
  z.object({ operation: z.literal("page"), revision, page: pageFieldsSchema }).strict(),
]);
export type SectionFields = z.infer<typeof sectionFieldsSchema>;
export interface SectionRow extends SectionFields { id: string; order: number }
export interface SectionLayoutRow { id: string; type: string; title: string; label: string; visible: boolean; supported: boolean }
export interface PageWorkspace {
  page: z.infer<typeof pageFieldsSchema> & { slug: string };
  sections: SectionRow[];
  layout?: SectionLayoutRow[];
  revision: number;
}
export interface PageDirectoryEntry { slug: string; title: string; published: boolean; sectionCount: number; configured: boolean }
export const pageCatalog = [
  { slug: "home", title: "Home" }, { slug: "about", title: "About Us" },
  { slug: "services", title: "Services" }, { slug: "blog", title: "Blogs" },
  { slug: "hiring", title: "Career" }, { slug: "offers", title: "Offers" },
  { slug: "portfolio", title: "Portfolio" }, { slug: "industries", title: "Industries" },
  { slug: "contact", title: "Contact Us" },
];
export const homeReservedTypes = ["hero", "navigation", "ticker"];
