# Home Blogs, FAQs and footer

Admin ? Sections ? Home now has Blogs, FAQs and Footer tabs. Blog cards initially show three articles; All articles reveals the rest. Read more opens the full database-backed article in a native modal with Escape/close, focus containment/restoration and body scroll lock. An optional per-article URL can link to an external or later full blog page instead. No standalone blog routes are created. Dates, categories, full copy, cover uploads and order are editable. Starter articles are original technology/business guidance, not investment content from the reference.

FAQs initially show five questions, with the first expanded. Native details/summary provides keyboard access and one-open-at-a-time behavior; More questions reveals additional entries. Admin supports add/edit/delete/reorder.

Footer has four editable content/link columns, an editable invitation, copyright template (use {year} and {company}), and quote button. Original logo, company name, tagline, email/phone/address/WhatsApp and social links come from Site Settings. Missing contact/social values are omitted rather than invented; admin account details are never used as public contact information. The footer is responsive with navy branding and a subtle stripe texture. All public text and links come from MongoDB. Saves use the existing validated, protected and audited content endpoint.

Created: lib/home/end-seed.ts, components/public/home-blogs.tsx, components/public/home-faq.tsx, components/public/home-footer.tsx, components/admin/home-end-fields.tsx, app/home-end.css, docs/home-blogs-faq-footer.md; public/images/blog-software.jpg, blog-marketing.jpg, blog-local.jpg, blog-hiring.jpg.
Updated: app/page.tsx, lib/home/store.ts, lib/admin/page-schemas.ts, scripts/seed-home.ts, components/admin/home-editor.tsx, components/admin/page-section-editor.tsx, scripts/test-home.ts.

Stock cover sources: images.unsplash.com/photo-1498050108023-c5249f4df085, photo-1460925895917-afdab827c52f, photo-1441986300917-64674bd600d8 and photo-1521737711867-e3b97375f902. Stored locally; replace via admin.

Checks: npm run typecheck, npm run lint, npm run build, npm run test:home. Integration tests cover articles/popup/expansion/uploads, FAQ keyboard behavior/expansion, live footer settings/links/copyright, invalid dates, mobile overflow and existing Home regression. Screenshots: artifacts/home/29-home-blogs.png, 30-home-faqs.png, 31-home-footer.png, 33-footer-mobile.png.
