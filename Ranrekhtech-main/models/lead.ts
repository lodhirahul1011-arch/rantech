import { Schema } from "mongoose";
import { type BaseRecord, emailField, registeredModel, schemaOptions, text } from "./shared";
export type LeadStatus = "new" | "contacted" | "qualified" | "closed" | "spam";
export interface Lead extends BaseRecord {
  name: string; email: string; phone: string; message: string; source: string; status: LeadStatus;
  company: string; timeline: string; service: string; budget: string; preferredContact: string;
}
export const leadSchema = new Schema<Lead>({
  name: text(200, true), email: emailField, phone: { ...text(50), default: "" },
  message: text(10000, true), source: { ...text(200), default: "contact" },
  company: { ...text(160), default: "" }, timeline: { ...text(100), default: "" },
  service: { ...text(100), default: "" }, budget: { ...text(100), default: "" },
  preferredContact: { ...text(50), default: "" },
  status: { type: String, enum: ["new", "contacted", "qualified", "closed", "spam"], default: "new" },
}, schemaOptions);
leadSchema.index({ createdAt: -1 });
leadSchema.index({ status: 1, createdAt: -1 });
export const LeadModel = registeredModel("Lead", leadSchema, "leads");