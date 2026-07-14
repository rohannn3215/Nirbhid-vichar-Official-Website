/*
# Lock down admin access: email-allowlist RLS + storage policies

## Summary
This migration enforces backend security so that ONLY the two authorized admin
emails can insert, update, or delete any content or storage objects.

## Authorized admin emails
- rohanjadhav41247@gmail.com
- sairang.shirpur@gmail.com

## 1. Helper function
`is_authorized_admin()` returns TRUE when the current authenticated user's email
is in the allowlist. Used by every write policy and storage policy.

## 2. RLS policy changes (per table)
For every content table (articles, categories, breaking_news, news_pdfs,
short_news, poster_news, country_views):
- SELECT stays public (anon + authenticated) — the public site must read.
- INSERT / UPDATE / DELETE are restricted to `is_authorized_admin()`.

`site_visits` is left unchanged (counter incremented via SECURITY DEFINER RPC).

## 3. Storage bucket policies
`news-images` bucket: SELECT (read) public; INSERT/UPDATE/DELETE restricted to
authorized admins. Bucket is created if it does not already exist.

## 4. Important — disable public sign-up
Public sign-up should ALSO be disabled in the Supabase Dashboard under
Authentication > Providers > Email > "Enable email sign-ups" (turn OFF).
This SQL migration cannot toggle that GoTrue setting because the auth.config
table is not accessible in this environment. The RLS policies below are the
primary enforcement layer — even if an unauthorized user somehow registers,
they cannot write any data.

## 5. Notes
- All policies are dropped first to make the migration idempotent.
- No data is deleted or modified.
*/

-- ============================================================
-- 1. Authorized admin helper function
-- ============================================================
CREATE OR REPLACE FUNCTION is_authorized_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(
    auth.jwt() ->> 'email' IN (
      'rohanjadhav41247@gmail.com',
      'sairang.shirpur@gmail.com'
    ),
    false
  );
$$;

-- ============================================================
-- 2. Content tables — restrict writes to authorized admins
-- ============================================================

-- ---------- articles ----------
DROP POLICY IF EXISTS "public_select_articles" ON articles;
CREATE POLICY "public_select_articles" ON articles FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_articles" ON articles;
CREATE POLICY "admin_insert_articles" ON articles FOR INSERT
  TO authenticated WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "admin_update_articles" ON articles;
CREATE POLICY "admin_update_articles" ON articles FOR UPDATE
  TO authenticated USING (is_authorized_admin()) WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "admin_delete_articles" ON articles;
CREATE POLICY "admin_delete_articles" ON articles FOR DELETE
  TO authenticated USING (is_authorized_admin());

-- ---------- categories ----------
DROP POLICY IF EXISTS "public_select_categories" ON categories;
CREATE POLICY "public_select_categories" ON categories FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_categories" ON categories;
CREATE POLICY "admin_insert_categories" ON categories FOR INSERT
  TO authenticated WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "admin_update_categories" ON categories;
CREATE POLICY "admin_update_categories" ON categories FOR UPDATE
  TO authenticated USING (is_authorized_admin()) WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "admin_delete_categories" ON categories;
CREATE POLICY "admin_delete_categories" ON categories FOR DELETE
  TO authenticated USING (is_authorized_admin());

-- ---------- breaking_news ----------
DROP POLICY IF EXISTS "public_select_breaking" ON breaking_news;
CREATE POLICY "public_select_breaking" ON breaking_news FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_breaking" ON breaking_news;
CREATE POLICY "admin_insert_breaking" ON breaking_news FOR INSERT
  TO authenticated WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "admin_update_breaking" ON breaking_news;
CREATE POLICY "admin_update_breaking" ON breaking_news FOR UPDATE
  TO authenticated USING (is_authorized_admin()) WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "admin_delete_breaking" ON breaking_news;
CREATE POLICY "admin_delete_breaking" ON breaking_news FOR DELETE
  TO authenticated USING (is_authorized_admin());

-- ---------- news_pdfs ----------
DROP POLICY IF EXISTS "public_select_pdfs" ON news_pdfs;
CREATE POLICY "public_select_pdfs" ON news_pdfs FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_pdfs" ON news_pdfs;
CREATE POLICY "admin_insert_pdfs" ON news_pdfs FOR INSERT
  TO authenticated WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "admin_update_pdfs" ON news_pdfs;
CREATE POLICY "admin_update_pdfs" ON news_pdfs FOR UPDATE
  TO authenticated USING (is_authorized_admin()) WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "admin_delete_pdfs" ON news_pdfs;
CREATE POLICY "admin_delete_pdfs" ON news_pdfs FOR DELETE
  TO authenticated USING (is_authorized_admin());

-- ---------- short_news ----------
DROP POLICY IF EXISTS "public_select_short_news" ON short_news;
CREATE POLICY "public_select_short_news" ON short_news FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_short_news" ON short_news;
CREATE POLICY "admin_insert_short_news" ON short_news FOR INSERT
  TO authenticated WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "admin_update_short_news" ON short_news;
CREATE POLICY "admin_update_short_news" ON short_news FOR UPDATE
  TO authenticated USING (is_authorized_admin()) WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "admin_delete_short_news" ON short_news;
CREATE POLICY "admin_delete_short_news" ON short_news FOR DELETE
  TO authenticated USING (is_authorized_admin());

-- ---------- poster_news ----------
DROP POLICY IF EXISTS "select_poster_news" ON poster_news;
CREATE POLICY "select_poster_news" ON poster_news FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_poster_news" ON poster_news;
CREATE POLICY "insert_poster_news" ON poster_news FOR INSERT
  TO authenticated WITH CHECK (is_authorized_admin());

-- Clean up old policy names from previous migrations
DROP POLICY IF EXISTS "update_poster_news" ON poster_news;
DROP POLICY IF EXISTS "admin_update_poster_news" ON poster_news;
CREATE POLICY "admin_update_poster_news" ON poster_news FOR UPDATE
  TO authenticated USING (is_authorized_admin()) WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "delete_poster_news" ON poster_news;
CREATE POLICY "delete_poster_news" ON poster_news FOR DELETE
  TO authenticated USING (is_authorized_admin());

-- ---------- country_views ----------
DROP POLICY IF EXISTS "anon_select_country_views" ON country_views;
CREATE POLICY "anon_select_country_views" ON country_views FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_country_views" ON country_views;
CREATE POLICY "auth_insert_country_views" ON country_views FOR INSERT
  TO anon, authenticated WITH CHECK (is_authorized_admin());

DROP POLICY IF EXISTS "auth_update_country_views" ON country_views;
CREATE POLICY "auth_update_country_views" ON country_views FOR UPDATE
  TO anon, authenticated USING (is_authorized_admin()) WITH CHECK (is_authorized_admin());

-- ============================================================
-- 3. Storage bucket: news-images
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('news-images', 'news-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "public_read_news_images" ON storage.objects;
CREATE POLICY "public_read_news_images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'news-images');

DROP POLICY IF EXISTS "admin_upload_news_images" ON storage.objects;
CREATE POLICY "admin_upload_news_images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'news-images' AND is_authorized_admin());

DROP POLICY IF EXISTS "admin_update_news_images" ON storage.objects;
CREATE POLICY "admin_update_news_images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'news-images' AND is_authorized_admin())
  WITH CHECK (bucket_id = 'news-images' AND is_authorized_admin());

DROP POLICY IF EXISTS "admin_delete_news_images" ON storage.objects;
CREATE POLICY "admin_delete_news_images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'news-images' AND is_authorized_admin());
