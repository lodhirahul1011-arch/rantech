import { Schema } from "mongoose";
import { type BaseRecord, orderField, registeredModel, schemaOptions, text } from "./shared";
export interface Service extends BaseRecord { name: string; description: string; icon: string; order: number }
export const serviceSchema = new Schema<Service>({
  name: text(200, true), description: { ...text(20000), default: "" },
  icon: { ...text(100), default: "" }, order: orderField,
}, schemaOptions);
serviceSchema.index({ order: 1 });
export const ServiceModel = registeredModel("Service", serviceSchema, "services");