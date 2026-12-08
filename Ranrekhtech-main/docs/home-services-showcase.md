# Home scroll services showcase

Admin ? Sections ? Home ? Services showcase controls a new Home-only service section, inserted after About Us. Its data is separate from both the existing Hero service visuals and the global Services list.

The reference layout has a two-line heading, introduction, blue progress line and a service image/preview beside a numbered service name, headline, description, feature tags and two buttons. Desktop screens at least 1000px wide and 700px tall use a sticky stage: ordinary scrolling advances services one by one and updates progress. Service buttons allow direct navigation to a step. No wheel/touch events are intercepted. Scrolling backward reverses steps, and scrolling past the track continues normally. Scroll/resize work is throttled through requestAnimationFrame.

Mobile, shorter viewports and reduced-motion preferences use normal stacked services, avoiding scroll traps and clipped copy. Mobile/tablet services fade in when they enter view. Reduced motion removes the reveal/slide effects and renders all services normally. Without JavaScript, all service content is visible.

Editor fields cover heading lines, introduction, eyebrow, every service name/headline/body, feature tags (one per line), image upload/path/description, per-service buttons, order and section visibility. Leave a service image blank to show a labeled illustrative workspace preview. The preview labels, metrics, chart values and navigation are editable; they are not claims of client performance. Add/remove/reorder services. Zod validates the same payload on client and server; authenticated, rate-limited, CSRF-protected, revision-checked MongoDB saves include transactional audit logs. No dependencies or env vars added.

Created: lib/home/services-seed.ts, components/public/home-services-showcase.tsx, components/admin/service-showcase-fields.tsx, docs/home-services-showcase.md.
Updated: app/page.tsx, app/home.css, lib/home/store.ts, lib/admin/page-schemas.ts, scripts/seed-home.ts, components/admin/home-editor.tsx, components/admin/page-section-editor.tsx, scripts/test-home.ts.

Checks: npm run typecheck, npm run lint, npm run build, npm run test:home. Integration tests exercise admin drafts/uploads/saves, all four scroll steps, direct step selection, sticky positioning, reduced-motion/mobile fallback, hide/show, and isolation from Hero/About Us page data. Screenshots: artifacts/home/23-services-showcase-desktop.png and 24-services-showcase-mobile.png. Seed adds missing defaults only.
