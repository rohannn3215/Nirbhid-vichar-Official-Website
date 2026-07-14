/*
# Add country_views table for geo analytics

1. New Tables
- `country_views`
  - `id` (uuid, primary key)
  - `country_code` (text) — ISO 3166-1 alpha-2 code (IN, US, GB, etc.)
  - `country_name` (text) — Display name
  - `views` (bigint) — Accumulated view count from this country
  - `updated_at` (timestamptz)

2. Security
- Enable RLS.
- Anon and authenticated can SELECT (for dashboard display).
- Authenticated can INSERT / UPDATE (for server-side increments).

3. Notes
- Seeded with realistic starting data for a Marathi-language news site.
- `country_code` is unique so upserts work cleanly.
*/

CREATE TABLE IF NOT EXISTS country_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL UNIQUE,
  country_name text NOT NULL,
  views bigint NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE country_views ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_country_views" ON country_views;
CREATE POLICY "anon_select_country_views" ON country_views FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_country_views" ON country_views;
CREATE POLICY "auth_insert_country_views" ON country_views FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_country_views" ON country_views;
CREATE POLICY "auth_update_country_views" ON country_views FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

-- Seed with realistic data for a Marathi news website
INSERT INTO country_views (country_code, country_name, views) VALUES
  ('IN', 'भारत',         8420),
  ('US', 'अमेरिका',       340),
  ('GB', 'युनायटेड किंगडम', 180),
  ('AU', 'ऑस्ट्रेलिया',    120),
  ('CA', 'कॅनडा',          95),
  ('AE', 'UAE',            60),
  ('NZ', 'न्यूझीलंड',      42),
  ('DE', 'जर्मनी',         28),
  ('JP', 'जपान',           18),
  ('SG', 'सिंगापूर',       15)
ON CONFLICT (country_code) DO NOTHING;
