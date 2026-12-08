# Admin authentication (Step 3)

Use Node 22.13+ and MongoDB. Copy .env.example to .env.local, configure a random AUTH_SECRET (32+ characters), the canonical NEXT_PUBLIC_SITE_URL, SMTP and bootstrap credentials. Run npm run seed:admin once. Remove the bootstrap password afterward. The seed creates unique user indexes and TTL indexes. Re-running it never resets a password or creates another super-admin.

Start with npm run dev. Visit /admin/login. Secure cookies are always enabled: use localhost for local browser testing and HTTPS for deployed/custom-domain access. A LAN HTTP URL will not work. Set NEXT_PUBLIC_SITE_URL to the exact origin being used.

Login accepts username or email, then password. New admins must enroll in either authenticator TOTP (Google Authenticator compatible) or email OTP. Enrolled users must use their selected method. Password alone never grants access. Changing MFA methods and recovery require a future authenticated security-management step; no insecure fallback is exposed.

Email OTP uses a cryptographically random 6-digit code, expires after five minutes, resends after 60 seconds, and is stored as a keyed hash. Codes are not logged. SMTP must support TLS. TOTP secrets are AES-256-GCM encrypted using AUTH_SECRET. Accepted codes cannot be replayed within their 30-second period. Challenges expire after ten minutes and are consumed atomically.

Sessions use random 256-bit tokens; MongoDB stores only SHA-256 hashes. Cookies are HTTP-only, Secure, SameSite=Strict, and expire after eight hours. Logout deletes the server-side session. Expiry checks do not depend on timely MongoDB TTL cleanup. Every protected request reloads the user to check active status and role.

Next.js 16 uses proxy.ts (the replacement for middleware.ts). It protects /admin and /api/admin, except login and explicit authentication handlers. Protected server pages also use requireAdmin; future API handlers must do the same and validate the required role. API rate limits are applied by proxy. Auth POST handlers validate Zod schemas, the canonical Origin, content type, and a double-submit CSRF token. No GET mutates authentication state.

Password and verification attempt reservations are atomic across serverless instances. Both IP and canonical user ID are checked, so username/email aliases share a bucket. Five failed or simultaneous attempts lock that bucket; the fifth starts a 15-minute lock. Successful checks refund their reservations. Different IP/account buckets and broader traffic limits also protect delivery and API routes. Vercel ingress supplies the trusted IP header. Outside Vercel, requests deliberately share a local bucket; another host requires an explicitly trusted proxy integration.

Security headers include CSP, X-Frame-Options, Referrer-Policy, nosniff and production HSTS. CSP allows inline Next.js/theme bootstrapping; a per-request nonce CSP is deferred. Auth responses are no-store. This step does not build the admin content dashboard, user provisioning UI or recovery flows.

Verification: npm run typecheck, npm run lint, npm run build, npm run test:auth.
The automated integration runner uses an isolated ephemeral MongoDB and local TLS SMTP server. No real emails or production database writes occur. Browser screenshots go into artifacts/auth/. It covers first enrollment, returning sign-in, email OTP, CSRF, route protection, logout/replay, expiry and rate limits.