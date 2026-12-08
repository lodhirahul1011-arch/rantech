import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import {
  PageModel, SectionModel, ServiceModel, OfferModel, PortfolioModel,
  LeadModel, HiringPostModel, SiteSettingsModel, AdminUserModel, AuditLogModel, MediaAssetModel, AdminRevisionModel,
} from "../models";

loadEnvConfig(process.cwd());
async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");
  await mongoose.connect(process.env.MONGODB_URI, { autoIndex: false });
  // createIndexes adds declared indexes; it does not drop existing indexes or data.
  for (const model of [PageModel, SectionModel, ServiceModel, OfferModel, PortfolioModel, LeadModel, HiringPostModel, SiteSettingsModel, AdminUserModel, AuditLogModel, MediaAssetModel, AdminRevisionModel]) {
    await model.createIndexes();
  }
  console.log("Declared model indexes created.");
}
main().catch(() => {
  console.error("Index creation failed. Check database access and existing duplicate values.");
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());