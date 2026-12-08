import { Schema } from "mongoose";
import { registeredModel } from "./shared";
export type RevisionArea = "settings" | "services" | "home" | `page:${string}`;
export interface AdminRevision { _id: RevisionArea; version: number }
const schema = new Schema<AdminRevision>({
  _id: { type: String, required: true, maxlength: 110, match: /^(?:settings|services|home|page:[a-z0-9]+(?:-[a-z0-9]+)*)$/ },
  version: { type: Number, required: true, min: 0 },
}, { strict: "throw", autoIndex: false, versionKey: false });
export const AdminRevisionModel = registeredModel("AdminRevision", schema, "admin_revisions");