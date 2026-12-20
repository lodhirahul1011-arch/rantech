import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import { initialHomeBlogs, initialHomeFaq, initialHomeFooter } from "../lib/home/end-seed";
import { initialHomeServiceFeatures } from "../lib/home/service-features-seed";
import { initialHomeServices } from "../lib/home/services-seed";
import { initialHomeComparison } from "../lib/home/comparison-seed";
import { initialHomeStats, initialHomeTestimonials } from "../lib/home/stories-seed";
import { initialHomeAbout } from "../lib/home/about-seed";
import { initialHome } from "../lib/home/seed-data";
import { PageModel, SectionModel, SiteSettingsModel, AdminUserModel, AuditLogModel } from "../models";

loadEnvConfig(process.cwd());
async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");
  await mongoose.connect(process.env.MONGODB_URI, { autoIndex: false });
  const user = await AdminUserModel.findOne({ role: "super-admin", active: true });
  if (!user) throw new Error("Create the super-admin before seeding home content.");
  await mongoose.connection.transaction(async session => {
    let settings = await SiteSettingsModel.findById("global").session(session);
    if (!settings) {
      settings = new SiteSettingsModel({
        companyName: "RanRek Technologies",
        ...initialHome.branding,
        email: "info.ranrekhtech@gmail.com",
        phone: "+91 79742 66346",
        address: "Krishak Nagar Karond Bhopal Mp 462038",
        whatsapp: "+917974266346",
        socialLinks: [
          { platform: "Instagram", url: "https://www.instagram.com/lodhi2449" },
          { platform: "Twitter/X", url: "https://x.com/RanRekTechnolo" },
          { platform: "WhatsApp", url: "https://wa.me/917974266346" },
        ],
      });
      await settings.save({ session });
    } else {
      settings.email = "info.ranrekhtech@gmail.com";
      settings.phone = "+91 79742 66346";
      settings.whatsapp = "+917974266346";
      settings.socialLinks = [
        { platform: "Instagram", url: "https://www.instagram.com/lodhi2449" },
        { platform: "Twitter/X", url: "https://x.com/RanRekTechnolo" },
        { platform: "WhatsApp", url: "https://wa.me/917974266346" },
      ];
      await settings.save({ session });
    }
    if (!settings.logo || !settings.favicon || !settings.tagline) {
      settings.logo ||= initialHome.branding.logo;
      settings.favicon ||= initialHome.branding.favicon;
      settings.tagline ||= initialHome.branding.tagline;
      await settings.save({ session });
      await AuditLogModel.create([{ user: user._id, action: "home.branding-seed", target: "SiteSettings:global" }], { session });
    }
    let page = await PageModel.findOne({ slug: "home" }).session(session);
    if (!page) {
      page = new PageModel({ slug: "home", title: "Home", published: true, seoTitle: initialHome.seoTitle, seoDescription: initialHome.seoDescription });
      await page.save({ session });
    }
    for (const [type, fields] of [
      ["hero", initialHome.hero],
      ["about", initialHomeAbout],
      ["service-showcase", initialHomeServices],
      ["service-features", initialHomeServiceFeatures],
      ["testimonials", initialHomeTestimonials],
      ["stats", initialHomeStats],
      ["comparison", initialHomeComparison],
      ["blog-preview", initialHomeBlogs],
      ["faq", initialHomeFaq],
      ["footer", initialHomeFooter],
      ["navigation", { visible: true, items: initialHome.navigation.items.map(i => ({ title: i.title, link: i.link })) }],
      ["ticker", { visible: true, title: initialHome.ticker.title, buttons: [initialHome.ticker.button] }],
    ] as const) {
      const existing = await SectionModel.findOne({ page: page._id, type }).session(session);
      if (!existing) {
        const section = new SectionModel({ ...fields, page: page._id, type });
        await section.save({ session });
        await AuditLogModel.create([{ user: user._id, action: "home.seed", target: "Section:" + section._id.toHexString() }], { session });
      } else if (type === "stats") {
        existing.visible = false;
        await existing.save({ session });
      }
    }
  });
  console.log("Missing home content initialized. Existing content and offers were preserved.");
}
main().catch(() => { console.error("Home seed failed. Check the replica-set connection and seed the super-admin first."); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());