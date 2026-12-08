import { Schema, type Types } from "mongoose";
import { type BaseRecord, registeredModel, schemaOptions, text } from "./shared";

export interface Page extends BaseRecord {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  published: boolean;
  sectionOrder?: Types.ObjectId[];
}
export const pageSchema = new Schema<Page>({
  slug: { ...text(100, true), lowercase: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  title: text(300, true),
  seoTitle: { ...text(200), default: "" },
  seoDescription: { ...text(500), default: "" },
  sectionOrder: { type: [Schema.Types.ObjectId], ref: "Section", default: [], validate: (ids: Types.ObjectId[]) => ids.length <= 200 && new Set(ids.map(String)).size === ids.length },
  published: { type: Boolean, required: true, default: false },
}, schemaOptions);
pageSchema.index({ slug: 1 }, { unique: true });
pageSchema.index({ published: 1 });
export const PageModel = registeredModel("Page", pageSchema, "pages");