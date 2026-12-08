import { Schema } from "mongoose";
import { type BaseRecord, registeredModel, schemaOptions, text } from "./shared";
export interface HiringPost extends BaseRecord {
  title: string; location: string; type: string; description: string; active: boolean;
}
export const hiringPostSchema = new Schema<HiringPost>({
  title: text(300, true), location: text(300, true), type: text(100, true),
  description: text(50000, true), active: { type: Boolean, required: true, default: false },
}, schemaOptions);
hiringPostSchema.index({ active: 1, createdAt: -1 });
export const HiringPostModel = registeredModel("HiringPost", hiringPostSchema, "hiring_posts");