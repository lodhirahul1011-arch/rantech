# Page-wise admin sections

Open Admin → Pages for the page directory, or Admin → Sections and choose a page from the selector. The directory includes Home, About Us, Services, Blogs, Career, Offers, Portfolio, Industries and Contact Us, plus additional Page records stored in MongoDB. A missing page is created as a draft before its sections are edited.

Home has dedicated tabs: Hero, Service visuals, Offer ticker, Navbar, Brand & logo, SEO & publishing, and More sections. Its existing content structure and audited save endpoint are preserved. Home form changes persist while switching tabs; Save home content applies all Home-form tabs together. Validation opens the tab that needs attention. More sections has its own independent saves.

Other pages have Page settings and one tab per section, with an Add section action. Each section can edit its type, title, subtitle, body, image, visibility, buttons and cards/items. Image uploads reuse the validated MongoDB media upload. Sections can be moved up/down or deleted after confirmation. Sections keep their own unsaved drafts when tabs are switched or another section is saved. The page selector warns before discarding drafts during a page switch.

Page title, SEO title/description and publishing state are editable in Page settings. Home publication and SEO remain in its dedicated Home tab. Home's hero, navigation and ticker are protected from generic section mutations and must be edited through their dedicated tabs. Sections on every endpoint are filtered by the parent Page, including updates, deletion and reorder.

All writes validate Zod input, check the active admin and role, enforce existing CSRF and rate limits, and commit their audit record in the same MongoDB transaction. Per-page revision records prevent stale saves and keep different pages independent. Existing settings/services/home revision IDs remain compatible. Restart the dev server after this schema update.

This builds the admin organization and content preparation tools. It does not create new public page layouts or render new section types automatically. Existing public Home rendering stays unchanged. A section appears publicly once its corresponding public renderer has been built.

New files:
- components/admin/editor-tabs.tsx
- components/admin/page-picker.tsx
- components/admin/create-page.tsx
- components/admin/page-section-editor.tsx
- app/admin/(workspace)/pages/page.tsx
- app/api/admin/pages/route.ts
- app/api/admin/pages/[slug]/sections/route.ts
- lib/admin/page-schemas.ts
- lib/admin/page-store.ts

Updated:
- components/admin/home-editor.tsx
- app/admin/(workspace)/sections/page.tsx
- models/admin-revision.ts
- lib/admin/content-store.ts
- scripts/test-home.ts
- scripts/test-admin-layout.ts

Verify with npm run typecheck, npm run lint, npm run build, npm run test:home and npm run test:admin-layout. The expanded Home integration suite uses a temporary replica set and covers Home tab drafts, page creation, section CRUD/order, independent drafts, cross-page isolation, Home reserved types, audit writes, mobile tabs and the public Home regression. Existing content/auth/model suites remain available.