# Home ticker, navbar and hero

Run npm run seed:home after the first super-admin exists, using Atlas or a local MongoDB replica set. It initializes missing home/navigation/ticker sections and brand settings without overwriting existing content. It does not invent or activate discounts.

Edit Admin → Sections for the home page: headline, accent line, description, tagline, both CTA texts/links, highlights, navbar labels/URLs, original-logo/favicon paths, offer percentages/activation/dates and each service image. Dashboard labels, sample values, charts and decorative assistant copy can be edited in each service's advanced preview JSON. Dates in the offer editor are explicitly UTC.

Place the supplied original logo at public/logo.png and your favicon at public/favicon.ico, or upload the original logo from admin. The public navbar uses the actual image; it does not redraw your logo. Until a file exists, the database company name is shown. The previous starter favicon has been removed. Uploaded PNG/JPEG/WebP logos retain their artwork while being optimized to WebP. The hero also accepts dashboard/service images via MongoDB-backed uploads.

Public copy, links, offers and visual labels come from MongoDB. Initial copy lives only in the seed/editor initialization, never as a public rendering fallback. Navigation is stored as a Section of type navigation, hero as type hero and ticker as type ticker, linked to the home Page. SiteSettings contains the tagline and original-logo/favicon paths. Active offers are queried by date at request time; the ticker hides when no valid offer is active. Percentage badges always use the real discountPercent field.

The public route dynamically queries MongoDB. Saves are validated, session/role checked, rate limited, CSRF protected, conflict checked and transactionally audited. No redeploy is needed for database edits. Static public files require a deployment when added to Vercel; admin uploads do not.

The visual follows the supplied screenshot's centered two-line heading, CTA row and layered dashboard cards, using RanRek colors and four service previews. No reference-site assets, external chatbot URL or reference-site copy is included. Dashboard figures are illustrative and labeled as such. The assistant is a decorative preview, not a functioning chatbot. Images replace the central dashboard for each slide; leaving them blank renders the editable code-native dashboard.

Motion includes offer scrolling, reveal/floating effects, a fine-pointer glow, subtle dashboard tilt and button hover effects. Carousel autoplay pauses on hover/focus, when the page is hidden and with reduced-motion preference; tabs support keyboard arrows, Home/End and manual pause. The original pointer remains available. Narrow screens use a mobile menu and simplified dashboard. No other public page, footer or below-hero section is built; nav/CTA destination pages remain for later steps.

Verification: npm run typecheck, npm run lint, npm run build, npm run test:home, plus existing authentication/content/model/layout regression suites. Screenshots use an isolated temporary replica set under artifacts/home/.