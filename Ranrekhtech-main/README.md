# RanRek Technologies

Step 1 foundation: Next.js App Router, TypeScript, Tailwind CSS 4, Mongoose and next-themes.

## Local setup

1. Run npm ci.
2. Copy .env.example to .env.local and configure a real MongoDB URI and AUTH_SECRET.
3. Run npm run dev and open http://localhost:3000.

The root page is deliberately empty except for the temporary theme control. No marketing content is hardcoded. Inter is used when available, with Segoe UI and Arial fallbacks; there are no external font downloads.

## Verification

- npm run typecheck
- npm run lint
- npm run build
- Check light, dark and system controls; reload to verify the preference persists.

connectDB in lib/db.ts is server-only, shares pending connections, caches warm connections and permits retry after failure. A live connection test requires valid MongoDB credentials. No database call occurs during build.

Reserved folders contain .gitkeep files. Admin authentication and MongoDB-backed rate limiting are implemented in Step 3. Content models and the content-management dashboard belong to later steps. Deploy to Vercel when the requested implementation steps are complete.

## Admin authentication (Step 3)
See [docs/admin-auth.md](docs/admin-auth.md) for SMTP configuration, first-super-admin seeding, MFA choices and automated tests.

## Contact form email
See [docs/emailjs-contact.md](docs/emailjs-contact.md) to configure EmailJS browser sending and the required template variables.


## SEO (Phase 1 – technical, in code)

- Per-page titles/descriptions, canonical URLs, Open Graph + Twitter cards
  (`lib/public/seo.ts`, `app/opengraph-image.tsx`), favicon/apple icon/manifest.
- `app/sitemap.ts` (static routes + CMS blog articles) and `app/robots.ts`.
  Preview/development deployments are `noindex` + disallow-all; only the
  production deployment is indexable.
- JSON-LD: LocalBusiness/Organization, WebSite, BreadcrumbList, FAQPage
  (from CMS FAQs), Article (blog posts). Visible breadcrumbs on inner pages.
- Branded 404 (`app/not-found.tsx`), legacy-route redirects (`next.config.ts`).

### Phase 2 (after the custom domain is connected)

1. Set `NEXT_PUBLIC_SITE_URL` to the custom domain in Vercel (Production).
2. Google Search Console: add the domain property, set
   `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` if using the HTML-tag method,
   submit `/sitemap.xml`, verify indexing.
3. Google Analytics 4 + Bing Webmaster Tools; Google Business Profile
   (Bhopal address/phone must match the site exactly).
4. Final keyword research, content optimisation, Lighthouse/PageSpeed run
   on the production domain.
