"server-only";

import { cache } from "react";
import { connectDB } from "@/lib/db";
import { HiringPostModel, PageModel, SectionModel, SiteSettingsModel } from "@/models";

export type PublicPageData = {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  sections: Array<{
    id: string;
    type: string;
    title: string;
    subtitle: string;
    body: string;
    image: string;
    highlights: string[];
    buttons: Array<{ label: string; href: string; variant: string }>;
    items: Array<{
      title: string;
      subtitle: string;
      body: string;
      image: string;
      link: string;
      icon: string;
      buttons: Array<{ label: string; href: string; variant: string }>;
    }>;
  }>;
};

export const loadPublicPage = cache(async (slug: string): Promise<PublicPageData | null> => {
  if (!process.env.MONGODB_URI) return null;
  await connectDB();
  const page = await PageModel.findOne({ slug, published: true });
  if (!page) return null;
  const sections = await SectionModel.find({ page: page._id, visible: true }).sort({ order: 1, _id: 1 });
  await SiteSettingsModel.findById("global");
  return {
    slug,
    title: page.title,
    seoTitle: page.seoTitle || page.title,
    seoDescription: page.seoDescription || "",
    sections: sections.map(section => ({
      id: section._id.toHexString(),
      type: section.type,
      title: section.title,
      subtitle: section.subtitle,
      body: section.body,
      image: section.image,
      highlights: [...section.highlights],
      buttons: section.buttons.map(button => ({ label: button.label, href: button.href, variant: button.variant })),
      items: section.items.map(item => ({
        title: item.title ?? "",
        subtitle: item.subtitle ?? "",
        body: item.body ?? "",
        image: item.image ?? "",
        link: item.link ?? "",
        icon: item.icon ?? "",
        buttons: item.buttons.map(button => ({ label: button.label, href: button.href, variant: button.variant })),
      })),
    })),
  };
});

export type PublicHiringPost = {
  id: string;
  title: string;
  location: string;
  type: string;
  description: string;
};

export const loadPublicHiringPosts = cache(async (): Promise<PublicHiringPost[]> => {
  if (!process.env.MONGODB_URI) return [];
  await connectDB();
  const posts = await HiringPostModel.find({ active: true }).sort({ createdAt: -1 }).limit(30);
  return posts.map(post => ({
    id: post._id.toHexString(),
    title: post.title,
    location: post.location,
    type: post.type,
    description: post.description,
  }));
});
