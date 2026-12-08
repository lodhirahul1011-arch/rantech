/*
# Create project_inquiries table

1. New Tables
- `project_inquiries` — stores leads submitted through the agency website contact form.
  - `id` (uuid, primary key) — unique inquiry identifier.
  - `name` (text, not null) — person submitting the inquiry.
  - `company` (text, nullable) — optional business or company name.
  - `email` (text, not null) — reply-to email address.
  - `phone` (text, nullable) — optional phone or WhatsApp number.
  - `service` (text, not null) — service the client is interested in.
  - `budget` (text, nullable) — estimated budget range selected by the client.
  - `timeline` (text, nullable) — desired project timeline.
  - `message` (text, not null) — project description.
  - `status` (text, not null, default 'new') — pipeline status for the agency team.
  - `created_at` (timestamptz, default now()) — submission time.

2. Security
- Enable RLS on `project_inquiries`.
- INSERT allowed for anon + authenticated so the public contact form can submit leads.
- No SELECT/UPDATE/DELETE for anon — visitors can never read other people's inquiries.

3. Notes
- Single-tenant site with no sign-in; the agency manages leads via direct database access.
*/

CREATE TABLE IF NOT EXISTS project_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company text,
  email text NOT NULL,
  phone text,
  service text NOT NULL,
  budget text,
  timeline text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE project_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_project_inquiries" ON project_inquiries;
CREATE POLICY "anon_insert_project_inquiries" ON project_inquiries
  FOR INSERT TO anon, authenticated WITH CHECK (true);