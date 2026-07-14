/*
# Fix remaining security gaps

## Summary
1. Revoke EXECUTE on is_authorized_admin() from anon — it was still granted despite the previous migration. The function is only used in authenticated-scoped RLS policies, so anon doesn't need it.
2. Drop duplicate "anon_read_site_visits" SELECT policy on site_visits — it duplicates "public_select_site_visits". Both have the same qual (true) and roles (anon, authenticated), so only one is needed.

## Security
- is_authorized_admin() no longer executable by anon role
- site_visits has no duplicate policies
*/

-- Revoke EXECUTE on is_authorized_admin from anon
REVOKE EXECUTE ON FUNCTION public.is_authorized_admin() FROM anon;

-- Drop duplicate site_visits SELECT policy
DROP POLICY IF EXISTS "anon_read_site_visits" ON public.site_visits;
