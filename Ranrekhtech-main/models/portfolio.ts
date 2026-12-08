import { Schema } from "mongoose";
import { type BaseRecord, imageField, linkField, orderField, registeredModel, schemaOptions, text } from "./shared";
export interface Portfolio extends BaseRecord {
  title: string; client: string; industry: string; image: string; link: string; order: number;
}
export const portfolioSchema = new Schema<Portfolio>({
  title: text(300, true), client: { ...text(200), default: "" },
  industry: { ...text(200), default: "" }, image: imageField, link: linkField, order: orderField,
}, schemaOptions);
portfolioSchema.index({ order: 1 });
export const PortfolioModel = registeredModel("Portfolio", portfolioSchema, "portfolio");