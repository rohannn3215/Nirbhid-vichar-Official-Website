/*
# Fix RLS Policies, Storage Listing, and SECURITY DEFINER Functions

## Summary
Fixes 9 security vulnerabilities across 3 areas:
1. short_news table had 3 "always true" RLS policies (DELETE, INSERT, UPDATE) that bypassed security for authenticated users. These are redundant — admin-scoped policies with is_authorized_admin() already exist. Also removes a duplicate SELECT policy.
2. Public storage buckets (news-images, news-pdfs) had broad SELECT policies allowing anyone to list all files. Public buckets serve objects via URL without needing SELECT policies. Replaced with admin-only SELECT policies so the admin panel can still list files, but anonymous users cannot.
3. Two SECURITY DEFINER functions (increment_site_visits, is_authorized_admin) were executable by anon/authenticated. Switched both to SECURITY INVOKER. For increment_site_visits, added RLS policies on site_visits so the anon-key frontend can still increment the counter. Revoked EXECUTE from PUBLIC and granted only to needed roles.

## Changes

### 1. short_news RLS — drop redundant always-true policies
- DROP "delete_short_news" (DELETE, qual=true) — redundant with admin_delete_short_news
- DROP "insert_short_news" (INSERT, with_check=true) — redundant with admin_insert_short_news
- DROP "update_short_news" (UPDATE, qual=true, with_check=true) — redundant with admin_update_short_news
- DROP "select_short_news" (SELECT, qual=true) — redundant with public_select_short_news

### 2. Storage — replace broad public SELECT with admin-only SELECT
- DROP "public_read_images" (SELECT on news-images, anon+authenticated)
- DROP "public_read_news_images" (SELECT on news-images, anon+authenticated)
- DROP "public_read_pdfs" (SELECT on news-pdfs, anon+authenticated)
- CREATE "admin_list_news_images" — SELECT on news-images for authenticated admins only
- CREATE "admin_list_news_pdfs" — SELECT on news-pdfs for authenticated admins only

### 3. Functions — switch SECURITY DEFINER → SECURITY INVOKER
- increment_site_visits(): SECURITY INVOKER, add RLS policies on site_visits for anon+authenticated
- is_authorized_admin(): SECURITY INVOKER, revoke EXECUTE from anon, keep authenticated+service_role
- Revoke EXECUTE FROM PUBLIC on both functions, grant only to needed roles

## Security
- short_news: only admin-scoped policies remain (is_authorized_admin() checks)
- Storage: public can access object URLs (public bucket) but cannot list files
- Functions: no longer run with elevated privileges; explicit role grants
- site_visits: RLS policies allow anon+authenticated to read and update the counter row

## Notes
1. Public buckets serve individual objects via URL without RLS — the broad SELECT policies were only needed for listing, which is an admin-only operation.
2. increment_site_visits() needs anon EXECUTE because the frontend (anon key) calls it on every page load to track visits.
3. is_authorized_admin() is only referenced in authenticated-scoped RLS policies, so anon EXECUTE is not needed.
4. site_visits UPDATE...RETURNING requires both SELECT and UPDATE RLS policies for the anon role.
*/

-- ═══ 1. short_news: drop redundant always-true policies ═══
DROP POLICY IF EXISTS "delete_short_news" ON public.short_news;
DROP POLICY IF EXISTS "insert_short_news" ON public.short_news;
DROP POLICY IF EXISTS "update_short_news" ON public.short_news;
DROP POLICY IF EXISTS "select_short_news" ON public.short_news;

-- ═══ 2. Storage: replace broad SELECT with admin-only SELECT ═══
DROP POLICY IF EXISTS "public_read_images" ON storage.objects;
DROP POLICY IF EXISTS "public_read_news_images" ON storage.objects;
DROP POLICY IF EXISTS "public_read_pdfs" ON storage.objects;

DROP POLICY IF EXISTS "admin_list_news_images" ON storage.objects;
CREATE POLICY "admin_list_news_images" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'news-images' AND public.is_authorized_admin());

DROP POLICY IF EXISTS "admin_list_news_pdfs" ON storage.objects;
CREATE POLICY "admin_list_news_pdfs" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'news-pdfs' AND public.is_authorized_admin());

-- ═══ 3. site_visits: add RLS policies for SECURITY INVOKER function ═══
ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_select_site_visits" ON public.site_visits;
CREATE POLICY "public_select_site_visits" ON public.site_visits
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "public_update_site_visits" ON public.site_visits;
CREATE POLICY "public_update_site_visits" ON public.site_visits
  FOR UPDATE TO anon, authenticated
  USING (true) WITH CHECK (true);

-- ═══ 4. Functions: switch to SECURITY INVOKER + fix grants ═══

-- increment_site_visits: SECURITY INVOKER (needs anon EXECUTE for frontend)
CREATE OR REPLACE FUNCTION public.increment_site_visits()
RETURNS bigint
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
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
$function$;

-- is_authorized_admin: SECURITY INVOKER (only reads auth.jwt(), no table access)
CREATE OR REPLACE FUNCTION public.is_authorized_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
SELECT coalesce(
  auth.jwt() ->> 'email' IN (
    'rohanjadhav41247@gmail.com',
    'sairang.shirpur@gmail.com'
  ),
  false
);
$function$;

-- Revoke EXECUTE from PUBLIC, grant only to needed roles
REVOKE EXECUTE ON FUNCTION public.increment_site_visits() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_site_visits() TO anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.is_authorized_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_authorized_admin() TO authenticated, service_role;
