import { Schema, type Types } from "mongoose";
import { registeredModel, text } from "./shared";
export interface AuditLog {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  action: string;
  target: string;
  createdAt: Date;
}
export const auditLogSchema = new Schema<AuditLog>({
  user: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true, immutable: true },
  action: { ...text(150, true), immutable: true },
  target: { ...text(500, true), immutable: true },
  createdAt: { type: Date, required: true, default: Date.now, immutable: true },
}, { strict: "throw", autoIndex: false });
auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ target: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 });
export const AuditLogModel = registeredModel("AuditLog", auditLogSchema, "audit_logs");