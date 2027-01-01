import "server-only";
import { orderHomeSections, homeSectionLabels } from "./section-order";
import { cache } from "react";
import { connectDB } from "@/lib/db";
import { PageModel, SectionModel, SiteSettingsModel, OfferModel } from "@/models";
import { AdminRevisionModel } from "@/models/admin-revision";
import { initialHome } from "./seed-data";
import type { Section } from "@/models/section";
import type { HomeEditorData, HeroFields, PreviewData } from "./schemas";

const emptyPreview: PreviewData = { caption: "", workspace: "", heading: "", search: "", navigation: [], chartTitle: "", chartLabels: [], chartValues: [], metrics: [], activityTitle: "", activities: [], workflowTitle: "", workflow: [], assistantTitle: "", assistantQuestion: "", assistantAnswer: "" };
function heroFields(section: Section): HeroFields {
  return {
    title: section.title, subtitle: section.subtitle, body: section.body, image: section.image,
    order: section.order, visible: section.visible, highlights: [...section.highlights],
    buttons: section.buttons.map(b => ({ label: b.label, href: b.href, variant: b.variant })),
    items: section.items.map((item) => ({
      title: item.title ?? "", subtitle: item.subtitle ?? "", body: item.body ?? "", image: item.image ?? "",
      icon: item.icon ?? "", link: item.link ?? "", buttons: item.buttons.map(b => ({ label: b.label, href: b.href, variant: b.variant })),
      preview: item.preview ? JSON.parse(JSON.stringify(item.preview)) : structuredClone(emptyPreview),
    })),
  };
}
export async function loadHomeEditor(): Promise<HomeEditorData> {
  const db = await connectDB();
  return db.connection.transaction(async session => {
    const page = await PageModel.findOne({ slug: "home" }).session(session);
    const sections = page ? await SectionModel.find({ page: page._id }).sort({ order: 1, _id: 1 }).session(session) : [];
    const settings = await SiteSettingsModel.findById("global").session(session);
    const offers = await OfferModel.find().sort({ createdAt: 1 }).limit(30).session(session);
    const revisions = await AdminRevisionModel.find({ _id: { $in: ["home", "settings"] } }).session(session);
    const hero = sections.find(s => s.type === "hero"), nav = sections.find(s => s.type === "navigation"), ticker = sections.find(s => s.type === "ticker");
    return {
      ...structuredClone(initialHome),
      revision: revisions.find(r => r._id === "home")?.version ?? 0,
      settingsRevision: revisions.find(r => r._id === "settings")?.version ?? 0,
      published: page?.published ?? false, seoTitle: page?.seoTitle ?? initialHome.seoTitle, seoDescription: page?.seoDescription ?? initialHome.seoDescription,
      branding: { logo: settings?.logo || "/logo.png", favicon: settings?.favicon || "/favicon.ico", tagline: settings?.tagline ?? initialHome.branding.tagline },
      hero: hero ? heroFields(hero) : structuredClone(initialHome.hero),
      navigation: nav ? { visible: nav.visible, items: nav.items.map(i => ({ title: i.title ?? "", link: i.link ?? "/" })) } : structuredClone(initialHome.navigation),
      ticker: ticker ? { visible: ticker.visible, title: ticker.title, button: ticker.buttons[0] ? { label: ticker.buttons[0].label, href: ticker.buttons[0].href, variant: ticker.buttons[0].variant } : initialHome.ticker.button } : structuredClone(initialHome.ticker),
      offers: offers.map(o => ({ id: o._id.toHexString(), title: o.title, description: o.description, bannerText: o.bannerText, discountPercent: o.discountPercent, active: o.active, startDate: o.startDate?.toISOString() ?? null, endDate: o.endDate?.toISOString() ?? null })),
    };
  });
}
export const loadPublicHome = cache(async () => {
  if (!process.env.MONGODB_URI) {
    if (process.env.NODE_ENV !== "development") return null;
    const { initialHomeBlogs, initialHomeFaq, initialHomeFooter } = await import("./end-seed");
    const { initialHomeServices } = await import("./services-seed");
    const { initialHomeAbout } = await import("./about-seed");
    return {
      ...initialHome, ...initialHome.branding, companyName: "RanRek Technologies",
      sectionOrder: ["hero", "about", "service-showcase", "service-features", "blog-preview", "faq", "footer"],
      navigation: initialHome.navigation.items, ticker: null, offers: [], socialLinks: [],
      contact: {email:"info.ranrekhtech@gmail.com",phone:"+91 79742 66346",whatsapp:"+917974266346",address:"Bhopal, Madhya Pradesh"},
      about: initialHomeAbout, serviceShowcase: { ...initialHomeServices, items: initialHomeServices.items.map(item => ({ ...item, preview: item.preview ?? emptyPreview })) }, serviceFeatures: null,
      blogs: initialHomeBlogs, faq: { ...initialHomeFaq, type: "faq", items: initialHomeFaq.items.map(item => ({ ...item, preview: item.preview ?? emptyPreview })) }, footer: initialHomeFooter,
      stats: null, testimonials: null, comparison: null
    };
  }
  await connectDB();
  const page = await PageModel.findOne({ slug: "home", published: true });
  if (!page) return null;
  const [settings, sections, offers] = await Promise.all([
    SiteSettingsModel.findById("global"),
    SectionModel.find({ page: page._id, visible: true }).sort({ order: 1, _id: 1 }),
    OfferModel.find({ active: true, $and: [
      { $or: [{ startDate: null }, { startDate: { $lte: new Date() } }] },
      { $or: [{ endDate: null }, { endDate: { $gt: new Date() } }] },
    ] }).sort({ createdAt: 1 }).limit(30),
  ]);
  const hero = sections.find(s => s.type === "hero"), nav = sections.find(s => s.type === "navigation"), ticker = sections.find(s => s.type === "ticker");
  return {
    sectionOrder: [...new Set(orderHomeSections(sections.map(s => ({ id: s._id.toHexString(), type: s.type, order: s.order })), page.sectionOrder?.map(String)).filter(s => !!homeSectionLabels[s.type]).map(s => s.type))],
    contact: {
      email: settings?.email || "info.ranrekhtech@gmail.com",
      phone: settings?.phone || "+91 79742 66346",
      address: settings?.address || "Krishak Nagar, Karond, Bhopal, Madhya Pradesh 462038",
      whatsapp: settings?.whatsapp || "+917974266346",
    },
    socialLinks: settings?.socialLinks.length ? settings.socialLinks.map(s => ({ platform: s.platform, url: s.url })) : [
      { platform: "Instagram", url: "https://www.instagram.com/lodhi2449" },
      { platform: "Twitter/X", url: "https://x.com/RanRekTechnolo" },
      { platform: "WhatsApp", url: "https://wa.me/917974266346" },
    ],
    blogs: sections.find(s => s.type === "blog-preview") ? heroFields(sections.find(s => s.type === "blog-preview")!) : null,
    faq: sections.find(s => s.type === "faq") ? heroFields(sections.find(s => s.type === "faq")!) : null,
    footer: sections.find(s => s.type === "footer") ? heroFields(sections.find(s => s.type === "footer")!) : null,
    companyName: settings?.companyName ?? "", logo: settings?.logo ?? "", favicon: settings?.favicon ?? "",
    tagline: settings?.tagline ?? "", seoTitle: page.seoTitle, seoDescription: page.seoDescription,
    hero: hero ? heroFields(hero) : null,
    serviceFeatures: sections.find(s => s.type === "service-features") ? { ...heroFields(sections.find(s => s.type === "service-features")!), featureGroups: sections.find(s => s.type === "service-features")!.featureGroups ? JSON.parse(JSON.stringify(sections.find(s => s.type === "service-features")!.featureGroups)) as import("./service-features").ServiceFeatureGroups : [] } : null,
    serviceShowcase: sections.find(s => s.type === "service-showcase") ? heroFields(sections.find(s => s.type === "service-showcase")!) : null,
    comparison: sections.find(s => s.type === "comparison") ? { ...heroFields(sections.find(s => s.type === "comparison")!), comparison: sections.find(s => s.type === "comparison")!.comparison ? JSON.parse(JSON.stringify(sections.find(s => s.type === "comparison")!.comparison)) as import("./comparison").Comparison : undefined } : null,
    stats: sections.find(s => s.type === "stats") ? heroFields(sections.find(s => s.type === "stats")!) : null,
    testimonials: sections.find(s => s.type === "testimonials") ? { ...heroFields(sections.find(s => s.type === "testimonials")!), mediaMode: sections.find(s => s.type === "testimonials")!.mediaMode ?? "image" } : null,
    about: sections.find(s => s.type === "about") ? heroFields(sections.find(s => s.type === "about")!) : null,
    navigation: nav?.items.map(i => ({ title: i.title ?? "", link: i.link ?? "" })) ?? [],
    ticker: ticker ? { title: ticker.title, button: ticker.buttons[0] ? { label: ticker.buttons[0].label, href: ticker.buttons[0].href } : null } : null,
    offers: offers.map(o => ({ id: o._id.toHexString(), title: o.title, text: o.bannerText || o.title, percent: o.discountPercent })),
  };
});
export type PublicHomeData = NonNullable<Awaited<ReturnType<typeof loadPublicHome>>>;