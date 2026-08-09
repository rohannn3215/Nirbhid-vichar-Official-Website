-- Migration: Add featured_partners table for Admin Local Partner Ad Management
CREATE TABLE IF NOT EXISTS public.featured_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  category text NOT NULL DEFAULT 'Local Business',
  logo text NOT NULL DEFAULT '🏢',
  poster text NOT NULL,
  tagline text,
  description text,
  website text DEFAULT '#',
  phone text,
  whatsapp text,
  maps text,
  priority integer NOT NULL DEFAULT 1,
  start_date text,
  end_date text,
  is_active boolean NOT NULL DEFAULT true,
  click_count integer NOT NULL DEFAULT 0,
  view_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.featured_partners ENABLE ROW LEVEL SECURITY;

-- Allow public read access to active partners
CREATE POLICY "select_featured_partners" ON public.featured_partners FOR SELECT
  TO anon, authenticated USING (true);

-- Allow authenticated admin users to insert/update/delete partners
CREATE POLICY "insert_featured_partners" ON public.featured_partners FOR INSERT
  TO authenticated WITH CHECK (public.is_authorized_admin());

CREATE POLICY "update_featured_partners" ON public.featured_partners FOR UPDATE
  TO authenticated USING (public.is_authorized_admin()) WITH CHECK (public.is_authorized_admin());

CREATE POLICY "delete_featured_partners" ON public.featured_partners FOR DELETE
  TO authenticated USING (public.is_authorized_admin());
