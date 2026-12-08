# Site Settings and Services (Step 6)

Use /admin/settings to edit company name, tagline, logo, email, phone, address, international WhatsApp number and social links. Uploading a logo stores a MediaAsset and an audit record. Save settings to apply it. Removing a logo clears its setting; it does not delete the stored asset. Other site settings, including colors, are preserved.

Use /admin/services to list, create, edit, delete and reorder services. The native drag handle works on desktop; up/down buttons support mobile and keyboard use. Delete requires an explicit confirmation. Icon identifiers are stored as text, never rendered as raw markup. The full icon rendering system remains part of public sections.

Both admin roles may edit these records. Every endpoint checks the active user and role on the server, validates Zod input, and mutation endpoints require canonical Origin, content type and double-submit CSRF verification. The existing MongoDB API limits apply; writes and uploads have additional per-user limits. Body sizes are bounded before parsing.

All content mutations and their AuditLog entry commit in the same MongoDB transaction. These operations require MongoDB Atlas or a local replica set; standalone mongod cannot provide transactions. Audit targets identify the record, and the log includes its actor, action and timestamp. Read operations do not generate audit entries.

Collection-wide revision tokens prevent a stale Settings form or service list from overwriting another admin's changes. On conflict, reload saved values and reapply the intended edits. Service reorder requests must contain every existing ID exactly once; inserts/deletes/reorders share the same revision guard. Reorders are committed atomically.

Logos remain entirely in MongoDB, not the Vercel filesystem. Accepted inputs are static PNG/JPEG/WebP, at most 2 MB and 4096x4096 pixels. The server checks decoded format/dimensions/frame count and re-encodes as WebP at a maximum 1600x1600, stripping metadata. SVG/HTML/animated/spoofed uploads are rejected. Uploaded but unapplied logos are visible only to authenticated admins; the currently applied logo is public through /api/media/:id. Unused assets remain for later Media Library management.

The public content pages are not built in this step. Root-layout revalidation is triggered after content writes so future public database-backed sections can refresh without deployment. No marketing content is hardcoded into public components.

Run npm run db:indexes to add the new media index to your configured database. Tests use only temporary isolated MongoDB instances:
- npm run test:admin-content (requires npm run build first)
- npm run test:admin-layout
- npm run test:auth
- npm run test:models
- npm run typecheck
- npm run lint

Screenshots are saved under artifacts/admin-content/. Settings and Services are the only completed content editors in this step.