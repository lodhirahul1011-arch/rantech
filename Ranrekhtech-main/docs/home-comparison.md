# Home comparison: Why RanRek

Admin ? Sections ? Home ? Why RanRek edits the new Home-only comparison section. Title and subtitle form the introduction. Section body is the closing message. The Buttons editor changes the quote CTA text and destination. Company columns, one highlighted company, row labels, each cell's text/status, legend labels and the explanatory note are editable without JSON. Add/remove columns (2?8), add/remove/reorder rows (1?20). The table preserves row/column alignment when columns change.

The public section follows the reference composition with brand navy/blue, subtle status dots, a tinted RanRek column, note and closing quote CTA. On mobile the table scrolls inside a focusable labeled region; semantic headers and text equivalents for status colors support keyboard and screen-reader users. Light/dark themes are supported. No new public page is built and existing Home sections are unchanged.

All content lives in the Home-owned comparison Section record. The optional typed comparison matrix is validated by Zod on the client and server and by Mongoose. Existing session/role, CSRF, rate limit, revision and transactional audit protections apply. The Home editors share one state/revision. Restart the dev server after the schema change.

Seed adds missing default content only. It describes general service models with a qualification rather than inventing competitor ratings or a charitable donation policy. Admin can replace the draft wording with verified business details.

Created: lib/home/comparison.ts, lib/home/comparison-seed.ts, components/public/home-comparison.tsx, components/admin/comparison-fields.tsx, docs/home-comparison.md.
Updated: models/section.ts, lib/admin/page-schemas.ts, lib/admin/page-store.ts, lib/home/store.ts, scripts/seed-home.ts, components/admin/home-editor.tsx, components/admin/page-section-editor.tsx, app/page.tsx, app/home.css, scripts/test-home.ts.

Test: npm run typecheck; npm run lint; npm run build; npm run test:home. Browser checks cover saved matrix/CTA changes, preserved drafts, row add/reorder/remove, malformed server payload rejection, mobile scroll containment, hide/show, page isolation and prior Home features. Screenshots: artifacts/home/20-home-comparison.png and 21-home-comparison-mobile.png.
