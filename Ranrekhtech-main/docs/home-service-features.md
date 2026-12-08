# Home: service feature sliders

A new Home-only section follows the Services showcase. Four service tabs each contain nine feature selections (36 defaults). The reference composition has a numbered feature list, full feature copy with two buttons and a large image or illustrative graphic. Content uses RanRek's services and brand colors; no financial-product images or claims are copied.

Admin ? Sections ? Home ? Service features: edit the two heading lines, introduction and eyebrow. Choose Edit service group, then Edit feature. Change its title/subtitle/description, upload an image, edit alternative text and up to two links. Move features up/down without losing any of the nine slots. Groups can be renamed, added or removed. Empty images show an illustrative graphic whose labels come from the selected feature. Each service group always requires nine features.

Desktop has a scrollable vertical feature list; mobile has horizontal service and feature selectors with stacked detail/image content. Arrow keys, Home and End select tabs and move focus. Changes animate with a short fade/slide; reduced motion removes animations. No autoplay interrupts reading.

The optional typed Section.featureGroups field stores all content in MongoDB. Zod validates fields, links, images and nine-feature group lengths on both client and server; Mongoose validates nested records. Existing authenticated, role-checked, CSRF-protected, rate-limited and audited section saves are reused. The media endpoint publishes nested feature images only when their owning section is visible on a published page; unapplied assets stay private. Restart the dev server after the schema change. Seed adds missing defaults only. Existing Hero/showcase/About records are preserved.

Created: lib/home/service-features.ts, lib/home/service-features-seed.ts, components/public/home-service-features.tsx, components/admin/service-feature-fields.tsx, docs/home-service-features.md.
Updated: models/section.ts, lib/admin/page-schemas.ts, lib/admin/page-store.ts, lib/home/store.ts, app/api/media/[id]/route.ts, scripts/seed-home.ts, components/admin/home-editor.tsx, components/admin/page-section-editor.tsx, app/page.tsx, app/home.css, scripts/test-home.ts.

Checks: npm run typecheck, npm run lint, npm run build, npm run test:home. Browser checks cover all 36 feature selections, keyboard navigation, uploads and public/private media, admin saves/reorder/drafts, server rejection of eight-feature groups, mobile orientation/overflow, visibility and isolation from existing content. Screenshots: artifacts/home/26-service-features-desktop.png and 27-service-features-mobile.png.
