# Mongoose models (Step 5)

Import typed models and record interfaces from models/index.ts. Each model reuses the Mongoose model registry during hot reload. Connect with lib/db.ts before querying. No page or editor is added in this step.

Models and collections:
- PageModel / pages: unique normalized slug, title, SEO fields, published (false by default). Store the home page under slug home.
- SectionModel / sections: page ObjectId references Page, type identifier, title/subtitle/body, typed items/buttons, image URL/path, nonnegative integer order, visible (true by default). Publication is inherited from Page.published.
- ServiceModel / services: name, description, icon identifier, order.
- OfferModel / offers: title, description, discountPercent (0–100), optional startDate/endDate, active (false by default), bannerText. End must be after start; start is inclusive, end exclusive.
- PortfolioModel / portfolio: title, client, industry, image URL/path, link, order.
- LeadModel / leads: name, normalized email, phone, message, source (contact), createdAt, status (new/contacted/qualified/closed/spam).
- HiringPostModel / hiring_posts: title, location, type (free text), description, active (false).
- SiteSettingsModel / site_settings: singleton _id global, logo URL/path, companyName, tagline, email, phone, address, whatsapp, typed socialLinks and hex colors. Only brand colors have defaults; company copy is supplied as database content.
- AdminUserModel / admin_users: requested email/passwordHash/totpSecret/role/twoFactorEnabled plus existing username, active, mfaMethod, lastTotpStep and bootstrap fields required by the completed login flow. Email and username are unique; role defaults to admin. Both email OTP and TOTP remain supported. Password hashes must be bcrypt hashes. Encrypt TOTP secrets with lib/auth/crypto before persistence. Secret fields are excluded from normal Mongoose queries and removed by toJSON; internal auth queries deliberately access hashes. Never serialize a privileged lean/raw result.
- AuditLogModel / audit_logs: user ObjectId references AdminUser, action, target string (ModelName:id), createdAt. Fields are immutable through normal document updates; the model is not a tamper-proof audit store. Do not expose update/delete actions for logs.

All content/admin-user records have createdAt/updatedAt timestamps. Audit records have only createdAt. Defaults, lengths, enums, references, ordering, safe URLs and discount/date validation are enforced. Nested items and buttons are bounded typed subdocuments, not unrestricted Mixed objects. Unknown fields are rejected. References do not provide database foreign-key enforcement: later CRUD handlers must check parent existence. Rich body fields are stored strings; rendering HTML will require sanitization.

Indexes are declared with autoIndex disabled. Run npm run db:indexes against the intended environment before deployment; it adds declared indexes without dropping existing ones. It can fail on pre-existing duplicate records; resolve duplicates explicitly. The bootstrap seed still creates its necessary unique/TTL auth indexes.

Use load/modify/save for updates with cross-field rules (offer dates and MFA enrollment), and use Zod at every future API/form boundary. Query updates require runValidators: true and do not run document validation hooks. Direct MongoDB collection writes bypass Mongoose validation entirely. No CRUD endpoint is added here.

Compatibility: the dashboard now reads the requested Section/Page/Offer fields. MFA confirmation sets twoFactorEnabled; the seed sets it false. New authentication audit records use the requested audit_logs shape. Existing auth_audit records are not altered or deleted. No existing content or users are automatically migrated and no real database is modified by tests.

Checks:
- npm run test:models (isolated temporary MongoDB)
- npm run typecheck
- npm run lint
- npm run build
- npm run test:admin-layout
- npm run test:auth