/*
# Add site visit counter

1. New Tables
- `site_visits`
  - `id` (int, primary key, fixed to 1) — single-row counter table
  - `visit_count` (bigint, default 0) — total number of site visits
  - `updated_at` (timestamptz) — last time the counter was incremented

2. Functions
- `increment_site_visits()` — SECURITY DEFINER function that atomically
  increments visit_count by 1 and returns the new value. Called by the
  public frontend (anon key) on every page load.

3. Security
- Enable RLS on `site_visits`.
- Allow anon + authenticated to SELECT (so the footer can display the count).
- The increment is performed via the SECURITY DEFINER RPC, which bypasses RLS,
  so anon cannot directly UPDATE the counter to an arbitrary value.

4. Important Notes
- The single row (id = 1) is seeded with visit_count = 0.
- The RPC is idempotent-safe: each call adds exactly 1.
*/

CREATE TABLE IF NOT EXISTS site_visits (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  visit_count bigint NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO site_visits (id, visit_count)
VALUES (1, 0)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE site_visits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_site_visits" ON site_visits;
CREATE POLICY "anon_read_site_visits"
ON site_visits FOR SELECT
TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION increment_site_visits()
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_count bigint;
BEGIN
  UPDATE site_visits
  SET visit_count = visit_count + 1,
      updated_at = now()
  WHERE id = 1
  RETURNING visit_count INTO new_count;

  RETURN new_count;
END;
$$;
