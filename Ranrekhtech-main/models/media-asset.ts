import { Schema, type Types } from "mongoose";
import { type BaseRecord, registeredModel, schemaOptions } from "./shared";
export interface MediaAsset extends BaseRecord {
  data: Buffer; contentType: string; size: number; width: number; height: number; createdBy: Types.ObjectId;
}
const schema = new Schema<MediaAsset>({
  data: { type: Buffer, required: true, select: false },
  contentType: { type: String, enum: ["image/webp"], required: true },
  size: { type: Number, required: true, min: 1, max: 2097152 },
  width: { type: Number, required: true, min: 1, max: 1600 },
  height: { type: Number, required: true, min: 1, max: 1600 },
  createdBy: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true },
}, schemaOptions);
schema.index({ createdAt: -1 });
export const MediaAssetModel = registeredModel("MediaAsset", schema, "media_assets");