# Home testimonials and stats

Admin ? Sections ? Home now includes Testimonials and Stats tabs. These share the existing single section-editor state and revision with About Us and More sections, so drafts survive tab changes and stale writes are rejected. Saves use the existing authenticated, role-checked, rate-limited, CSRF-protected and audited MongoDB endpoint.

Testimonials: choose Left-side media ? One fixed image or YouTube success stories. Upload a section image for the fixed image and fallback. In video mode each testimonial has its own HTTPS YouTube link; selecting a review updates both the video and its review. Multiple stories have selection dots. No autoplay. Valid watch, short, share and embed URLs are normalized to an allowlisted youtube-nocookie.com embed. The CSP permits only that external frame origin. Video playback also depends on YouTube embedding permissions and network availability.

Add customer name, role/company, full review and optional avatar path. A short excerpt appears on the card; Read more opens the complete review in a native modal with Escape, close, focus containment and focus restoration. Read more, Close, eyebrow and image description are editable. Empty defaults invite future stories instead of inventing customer quotes.

Stats: edit the heading, introduction, eyebrow and each label/value/icon. Add, remove and reorder cards. Initial values are dashes until verified figures are entered. No reference-company financial figures, experience claims or reviews are copied.

Only Home Sections are initialized. The separate About Us page, existing Home Hero and About content are preserved. Run npm run seed:home to add missing defaults without overwriting existing records. A dev-server restart is needed after the new optional Section.mediaMode schema field. Existing sections default to image mode.

Created: components/public/home-testimonials.tsx, components/public/home-stats.tsx, components/admin/story-fields.tsx, lib/home/stories-seed.ts, lib/home/youtube.ts, docs/home-stories.md.
Updated: app/page.tsx, app/home.css, next.config.ts, models/section.ts, lib/home/store.ts, lib/admin/page-schemas.ts, lib/admin/page-store.ts, components/admin/home-editor.tsx, components/admin/page-section-editor.tsx, scripts/seed-home.ts, scripts/test-home.ts.

Checks: npm run typecheck, npm run lint, npm run build, npm run test:home. The browser suite uses a temporary MongoDB replica set and synthetic reviews/stats only; YouTube frame requests are stubbed. It tests image/video switching, per-story frame URLs, unsafe URLs, modal open/close/Escape/focus, mobile dark layout, saving/hiding stats and isolation from the About Us page. Actual external video playback is not tested. Screenshots are under artifacts/home/13?17.
