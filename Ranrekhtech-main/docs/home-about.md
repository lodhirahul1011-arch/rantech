# Home About Us section

Home now has a centered introduction followed by a rounded team image, floating badge and two text blocks, based on the supplied reference. It adapts to light/dark themes and stacks on mobile. The initial badge describes four service capabilities; no years-of-experience claims are invented.

Edit at Admin ? Sections ? Home ? About Us. Section title is the headline, subtitle is the introductory text, and body is the main copy. Dedicated fields edit the eyebrow, image alternative text, journey heading/text and badge label/value. Upload a replacement team image and choose Save section. Show section controls visibility. This saves only the Home-owned Section record, not the About Us Page. All fields come from MongoDB. The existing authenticated, validated, rate-limited and audited section API handles saves.

The Home About and More sections tabs share one editor state and revision, preserving drafts across tabs and preventing stale writes. The initial content seed adds missing records only and never overwrites existing sections.

Default team photo: https://images.unsplash.com/photo-1522071820081-009f0129c71c. Stored locally at public/images/home-about-team.jpg; replace it through the admin. This is a stock illustration, not a claim that the pictured people work for RanRek.

Created: components/public/home-about.tsx, lib/home/about-seed.ts, public/images/home-about-team.jpg, docs/home-about.md.
Updated: app/page.tsx, app/home.css, lib/home/store.ts, scripts/seed-home.ts, components/admin/home-editor.tsx, components/admin/page-section-editor.tsx, app/admin/(workspace)/sections/page.tsx, scripts/test-home.ts.

Run npm run typecheck, npm run lint, npm run build, npm run test:home. Tests verify admin edits, draft retention, public updates, photo loading, mobile overflow, hide/show and isolation from About Us page content. Screenshots: artifacts/home/09-home-about-light.png, 10-home-about-dark.png, 11-home-about-mobile.png.
