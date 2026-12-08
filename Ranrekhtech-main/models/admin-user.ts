import { Schema, type Types } from "mongoose";
import { emailField, registeredModel, schemaOptions, text } from "./shared";

export interface AdminUser {
  _id: Types.ObjectId;
  email: string;
  username: string;
  passwordHash: string;
  totpSecret?: string;
  role: "super-admin" | "admin";
  twoFactorEnabled: boolean;
  active: boolean;
  mfaMethod?: "totp" | "email";
  lastTotpStep?: number;
  bootstrap?: boolean;
  createdAt: Date;
  updatedAt?: Date;
}
export const adminUserSchema = new Schema<AdminUser>({
  email: emailField,
  username: { ...text(32, true), lowercase: true, match: /^[a-z][a-z0-9_-]{2,31}$/ },
  passwordHash: { type: String, required: true, select: false, match: /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/ },
  // Application code must encrypt using lib/auth/crypto before persistence.
  totpSecret: { type: String, select: false, maxlength: 1024, validate: (value: string | undefined) => !value || (/^[A-Za-z0-9+/]+={0,2}$/.test(value) && Buffer.from(value, "base64").length >= 29) },
  role: { type: String, enum: ["super-admin", "admin"], default: "admin" },
  twoFactorEnabled: { type: Boolean, required: true, default: false },
  active: { type: Boolean, required: true, default: true },
  mfaMethod: { type: String, enum: ["totp", "email"] },
  lastTotpStep: { type: Number, select: false, min: 0, validate: Number.isInteger },
  bootstrap: { type: Boolean, select: false },
}, {
  ...schemaOptions,
  toJSON: { transform(_doc, ret) {
    const safe = ret as Record<string, unknown>;
    delete safe.passwordHash; delete safe.totpSecret; delete safe.lastTotpStep; delete safe.bootstrap;
    return safe;
  } },
});
adminUserSchema.pre("validate", function () {
  if (this.twoFactorEnabled && !this.mfaMethod) this.invalidate("mfaMethod", "Enabled 2FA requires an enrolled method.");
  if (this.twoFactorEnabled && this.mfaMethod === "totp" && (this.isNew || this.isSelected("totpSecret")) && !this.totpSecret) this.invalidate("totpSecret", "TOTP enrollment requires an encrypted secret.");
});
adminUserSchema.index({ email: 1 }, { unique: true });
adminUserSchema.index({ username: 1 }, { unique: true });
adminUserSchema.index({ bootstrap: 1 }, { unique: true, partialFilterExpression: { bootstrap: true } });
export const AdminUserModel = registeredModel("AdminUser", adminUserSchema, "admin_users");