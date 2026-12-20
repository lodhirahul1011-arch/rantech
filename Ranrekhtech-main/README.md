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
