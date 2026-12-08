import type { ServiceFeatureGroups } from "@/lib/home/service-features";
import type { Comparison } from "@/lib/home/comparison";
import { Schema, type Types } from "mongoose";
import { type BaseRecord, type SectionItem, type SectionButton, itemSchema, buttonSchema, imageField, orderField, registeredModel, schemaOptions, text } from "./shared";

export interface Section extends BaseRecord {
  page: Types.ObjectId;
  type: string;
  title: string;
  subtitle: string;
  body: string;
  items: SectionItem[];
  buttons: SectionButton[];
  image: string;
  order: number;
  visible: boolean;
  highlights: string[];
  mediaMode?: "image" | "video";
  comparison?: Comparison;
  featureGroups?: ServiceFeatureGroups;
}
const comparisonCell = new Schema({ text: { ...text(300, true) }, tone: { type: String, enum: ["strong", "average", "weak", "neutral"], required: true } }, { _id: false, strict: "throw" });
const comparisonSchema = new Schema<Comparison>({
  cornerLabel: text(150, true),
  columns: { type: [new Schema({ label: text(150, true), featured: { type: Boolean, required: true } }, { _id: false, strict: "throw" })], required: true, validate: (v: Comparison["columns"]) => v.length >= 2 && v.length <= 8 && v.filter(c => c.featured).length <= 1 },
  rows: { type: [new Schema({ label: text(150, true), cells: { type: [comparisonCell], required: true, validate: (v: unknown[]) => v.length >= 2 && v.length <= 8 } }, { _id: false, strict: "throw" })], required: true, validate: (v: unknown[]) => v.length >= 1 && v.length <= 20 },
  legend: { type: [new Schema({ tone: { type: String, enum: ["strong", "average", "weak", "neutral"], required: true }, label: text(150, true) }, { _id: false, strict: "throw" })], validate: (v: unknown[]) => v.length <= 4 },
  note: { ...text(1500), default: "" },
}, { _id: false, strict: "throw" });
const featureSchema = new Schema({ title: text(150, true), subtitle: text(200), body: text(2000, true), image: imageField, imageAlt: text(300), buttons: { type: [buttonSchema], validate: (v: unknown[]) => v.length <= 2 } }, { _id: false, strict: "throw" });
const featureGroupSchema = new Schema({ name: text(150, true), features: { type: [featureSchema], required: true, validate: (v: unknown[]) => v.length === 9 } }, { _id: false, strict: "throw" });
export const sectionSchema = new Schema<Section>({
  page: { type: Schema.Types.ObjectId, ref: "Page", required: true },
  type: { ...text(80, true), match: /^[a-z][a-z0-9-]*$/ },
  title: { ...text(300), default: "" },
  subtitle: { ...text(1000), default: "" },
  body: { ...text(100000), default: "" },
  items: { type: [itemSchema], default: [], validate: (value: unknown[]) => value.length <= 200 },
  buttons: { type: [buttonSchema], default: [], validate: (value: unknown[]) => value.length <= 10 },
  image: imageField,
  order: orderField,
  highlights: { type: [String], default: [], validate: (values: string[]) => values.length <= 4 && values.every(value => value.length <= 150) },
  featureGroups: { type: [featureGroupSchema], default: undefined, validate: (v: unknown[] | undefined) => !v || v.length >= 1 && v.length <= 8 },
  comparison: { type: comparisonSchema, default: undefined, validate: (v: Comparison | undefined) => !v || v.rows.every(row => row.cells.length === v.columns.length) },
  mediaMode: { type: String, enum: ["image", "video"], default: "image" },
  visible: { type: Boolean, required: true, default: true },
}, schemaOptions);
sectionSchema.index({ page: 1, visible: 1, order: 1 });
export const SectionModel = registeredModel("Section", sectionSchema, "sections");
