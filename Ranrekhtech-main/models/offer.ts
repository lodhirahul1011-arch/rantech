import { Schema } from "mongoose";
import { type BaseRecord, registeredModel, schemaOptions, text } from "./shared";
export interface Offer extends BaseRecord {
  title: string;
  description: string;
  discountPercent: number;
  startDate?: Date | null;
  endDate?: Date | null;
  active: boolean;
  bannerText: string;
}
export const offerSchema = new Schema<Offer>({
  title: text(300, true), description: { ...text(20000), default: "" },
  discountPercent: { type: Number, required: true, min: 0, max: 100, default: 0 },
  startDate: { type: Date, default: null }, endDate: { type: Date, default: null },
  active: { type: Boolean, required: true, default: false }, bannerText: { ...text(500), default: "" },
}, schemaOptions);
offerSchema.pre("validate", function () {
  if (this.startDate && this.endDate && this.endDate <= this.startDate) {
    this.invalidate("endDate", "End date must be after start date.");
  }
});
offerSchema.index({ active: 1, startDate: 1, endDate: 1 });
export const OfferModel = registeredModel("Offer", offerSchema, "offers");