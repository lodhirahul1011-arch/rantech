import "server-only";
import { connectDB } from "@/lib/db";
import { LeadModel, SectionModel, PageModel, OfferModel } from "@/models";

export interface DashboardStatistics {
  totalLeads: number;
  newLeadsToday: number;
  publishedSections: number;
  activeOffers: number;
}

/** IST is UTC+05:30 and does not observe daylight-saving time. */
export function indiaDayBounds(now: Date) {
  const shifted = new Date(now.getTime() + 330 * 60 * 1000);
  const start = new Date(Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) - 330 * 60 * 1000);
  return { start, end: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
}

export async function getDashboardStatistics(now = new Date()): Promise<DashboardStatistics> {
  await connectDB();
  const { start, end } = indiaDayBounds(now);
  const [totalLeads, newLeadsToday, sections, activeOffers] = await Promise.all([
    LeadModel.countDocuments({}),
    LeadModel.countDocuments({ createdAt: { $gte: start, $lt: end } }),
    SectionModel.aggregate<{ count: number }>([
      { $match: { visible: true } },
      { $lookup: { from: PageModel.collection.name, localField: "page", foreignField: "_id", as: "parent" } },
      { $match: { "parent.published": true } },
      { $count: "count" },
    ]),
    OfferModel.countDocuments({
      active: true,
      $and: [
        { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
        { $or: [{ endDate: null }, { endDate: { $gt: now } }] },
      ],
    }),
  ]);
  return { totalLeads, newLeadsToday, publishedSections: sections[0]?.count ?? 0, activeOffers };
}