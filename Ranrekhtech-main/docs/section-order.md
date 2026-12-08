# Drag-and-drop section order

Home ? Section order lists every content section, including Hero, hidden sections and Footer. Drag a row into position or use its up/down buttons. The drag handle also supports Arrow Up/Down. Save section order publishes the change immediately; Reset order discards only unsaved order edits. Navigation and the offer ticker remain site chrome at the top. Unbuilt section types are identified in the list and are not rendered publicly.

Other page editors also have a Section order tab, using their existing Section.order field. Their public layouts remain separate work. Home uses Page.sectionOrder to preserve the chosen order across later content edits; visible sections render in that order. Existing sites keep the previous display sequence until the first custom save. Newly added sections append without erasing a custom layout. Draft ordering survives Home tab switches.

The existing authenticated/role-checked, CSRF-protected and rate-limited endpoint validates a complete unique list of IDs for the selected page. It commits order, revision and audit log together. Stale saves and foreign-page IDs are rejected. No new dependencies or environment variables.

Created: components/admin/section-order.tsx, lib/home/section-order.ts, docs/section-order.md.
Updated: models/page.ts, lib/admin/page-schemas.ts, lib/admin/page-store.ts, lib/home/store.ts, app/api/admin/pages/[slug]/sections/route.ts, components/admin/home-editor.tsx, components/admin/page-section-editor.tsx, app/page.tsx, scripts/test-home.ts.

Test with npm run typecheck, npm run lint, npm run build, npm run test:home. Browser tests drag Blogs before Hero, verify the live DOM order, check keyboard/mobile controls, restore the original order and reject a stale save. Existing About section reordering and Home isolation checks remain. Screenshot: artifacts/home/32-section-order-desktop.png. Restart dev server after the Page schema change.
