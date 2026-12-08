import "server-only";
import { type ClientSession, type Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { SiteSettingsModel } from "@/models/site-settings";
import { ServiceModel } from "@/models/service";
import { AuditLogModel } from "@/models/audit-log";
import { AdminRevisionModel, type RevisionArea } from "@/models/admin-revision";
import { AuthError } from "@/lib/rate-limit";
import type { ServiceList, SettingsData, ServiceRow } from "./content-schemas";

export async function takeRevision(area: RevisionArea, expected: number, session: ClientSession) {
  const current = await AdminRevisionModel.findById(area).session(session);
  if (!current) {
    if (expected !== 0) throw new AuthError("Records changed. Reload before saving.", 409);
    await AdminRevisionModel.create([{ _id: area, version: 1 }], { session });
  } else {
    if (current.version !== expected) throw new AuthError("Another admin changed these records. Reload before saving.", 409);
    current.version += 1; await current.save({ session });
  }
}
export async function auditContent(user: Types.ObjectId, action: string, target: string, session: ClientSession) {
  await AuditLogModel.create([{ user, action, target }], { session });
}
export async function loadSettings(): Promise<SettingsData> {
  const db = await connectDB();
  return db.connection.transaction(async session => {
    const revision = await AdminRevisionModel.findById("settings").session(session);
    const settings = await SiteSettingsModel.findById("global").session(session);
    return { revision: revision?.version ?? 0, settings: {
      companyName: settings?.companyName ?? "", tagline: settings?.tagline ?? "", logo: settings?.logo ?? "",
      email: settings?.email ?? "", phone: settings?.phone ?? "", address: settings?.address ?? "",
      whatsapp: settings?.whatsapp ?? "", socialLinks: settings?.socialLinks.map(link => ({ platform: link.platform, url: link.url })) ?? [],
    } };
  }, { readConcern: { level: "snapshot" } });
}
export async function loadServices(): Promise<ServiceList> {
  const db = await connectDB();
  return db.connection.transaction(async session => {
    const revision = await AdminRevisionModel.findById("services").session(session);
    const services = await ServiceModel.find().sort({ order: 1, _id: 1 }).session(session);
    return { revision: revision?.version ?? 0, services: services.map(service => ({
      id: service._id.toHexString(), name: service.name, description: service.description, icon: service.icon, order: service.order,
    } satisfies ServiceRow)) };
  }, { readConcern: { level: "snapshot" } });
}