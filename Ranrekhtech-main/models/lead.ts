import { Schema } from "mongoose";
import { type BaseRecord, emailField, registeredModel, schemaOptions, text } from "./shared";
export type LeadStatus = "new" | "contacted" | "qualified" | "closed" | "spam";
export interface Lead extends BaseRecord {
  name: string; email: string; phone: string; company: string; service: string; budget: string; timeline: string; message: string; source: string; status: LeadStatus;
}
export const leadSchema = new Schema<Lead>({
  name: text(200, true), email: emailField, phone: { ...text(50), default: "" },
  company: { ...text(200), default: "" }, service: { ...text(200), default: "" },
  budget: { ...text(200), default: "" }, timeline: { ...text(200), default: "" },
  message: text(10000, true), source: { ...text(200), default: "contact" },
  status: { type: String, enum: ["new", "contacted", "qualified", "closed", "spam"], default: "new" },
}, schemaOptions);
leadSchema.index({ createdAt: -1 });
leadSchema.index({ status: 1, createdAt: -1 });
export const LeadModel = registeredModel("Lead", leadSchema, "leads");