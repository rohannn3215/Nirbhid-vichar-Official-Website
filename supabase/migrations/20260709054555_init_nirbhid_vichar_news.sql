/*
# Nirbhid Vichar News - Initial Schema

## Overview
Full schema for the Nirbhid Vichar Marathi news website. This creates all tables
needed for articles, categories, breaking news ticker, and e-paper PDF uploads.

## New Tables

### categories
Stores news categories (e.g. राजकारण, क्रीडा, व्यवसाय, etc.)
- id (uuid, primary key)
- name (text) — Marathi category name
- slug (text, unique) — URL-friendly identifier
- display_order (integer) — controls navbar order
- created_at (timestamptz)

### articles
Stores all news articles with rich-text HTML content.
- id (uuid, primary key)
- title (text) — Marathi headline
- excerpt (text) — short summary shown in cards
- content (text) — full HTML content from rich text editor
- image_url (text) — cover image URL
- category_id (uuid, FK → categories)
- is_featured (boolean) — show as hero/featured article
- is_breaking (boolean) — tag as breaking news
- published_at (timestamptz)
- views (integer) — incremented on each article view
- author (text) — byline
- tags (text[]) — optional tags array
- created_at / updated_at (timestamptz)

### breaking_news
Scrolling ticker items displayed in the red bar.
- id (uuid, primary key)
- text (text) — news text in Marathi
- is_active (boolean) — toggleable
- display_order (integer)
- created_at (timestamptz)

### news_pdfs
Weekly e-paper PDF uploads.
- id (uuid, primary key)
- title (text) — issue title
- description (text) — optional description
- file_url (text) — Supabase Storage URL
- cover_image_url (text) — optional thumbnail
- published_date (date)
- is_active (boolean)
- created_at (timestamptz)

## Security
- RLS enabled on all tables.
- Public (anon + authenticated) can SELECT all tables.
- Only authenticated users (admins) can INSERT/UPDATE/DELETE.
*/

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_select_categories" ON categories;
CREATE POLICY "public_select_categories" ON categories FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_categories" ON categories;
CREATE POLICY "admin_insert_categories" ON categories FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_categories" ON categories;
CREATE POLICY "admin_update_categories" ON categories FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_categories" ON categories;
CREATE POLICY "admin_delete_categories" ON categories FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- ARTICLES
-- ============================================================
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  excerpt text,
  content text,
  image_url text,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  is_featured boolean NOT NULL DEFAULT false,
  is_breaking boolean NOT NULL DEFAULT false,
  published_at timestamptz DEFAULT now(),
  views integer NOT NULL DEFAULT 0,
  author text DEFAULT 'संपादक',
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS articles_category_id_idx ON articles(category_id);
CREATE INDEX IF NOT EXISTS articles_published_at_idx ON articles(published_at DESC);
CREATE INDEX IF NOT EXISTS articles_is_featured_idx ON articles(is_featured);

ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_select_articles" ON articles;
CREATE POLICY "public_select_articles" ON articles FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_articles" ON articles;
CREATE POLICY "admin_insert_articles" ON articles FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_articles" ON articles;
CREATE POLICY "admin_update_articles" ON articles FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_articles" ON articles;
CREATE POLICY "admin_delete_articles" ON articles FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- BREAKING NEWS
-- ============================================================
CREATE TABLE IF NOT EXISTS breaking_news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE breaking_news ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_select_breaking" ON breaking_news;
CREATE POLICY "public_select_breaking" ON breaking_news FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_breaking" ON breaking_news;
CREATE POLICY "admin_insert_breaking" ON breaking_news FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_breaking" ON breaking_news;
CREATE POLICY "admin_update_breaking" ON breaking_news FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_breaking" ON breaking_news;
CREATE POLICY "admin_delete_breaking" ON breaking_news FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- NEWS PDFS (E-Paper)
-- ============================================================
CREATE TABLE IF NOT EXISTS news_pdfs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  file_url text NOT NULL,
  cover_image_url text,
  published_date date DEFAULT CURRENT_DATE,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE news_pdfs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_select_pdfs" ON news_pdfs;
CREATE POLICY "public_select_pdfs" ON news_pdfs FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_pdfs" ON news_pdfs;
CREATE POLICY "admin_insert_pdfs" ON news_pdfs FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_pdfs" ON news_pdfs;
CREATE POLICY "admin_update_pdfs" ON news_pdfs FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_pdfs" ON news_pdfs;
CREATE POLICY "admin_delete_pdfs" ON news_pdfs FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- SEED: Default categories
-- ============================================================
INSERT INTO categories (name, slug, display_order) VALUES
  ('मुख्यपृष्ठ', 'mukhyaprastha', 0),
  ('मुख्य बातम्या', 'mukhy-batamya', 1),
  ('राजकारण', 'rajkaran', 2),
  ('व्यवसाय', 'vyavsay', 3),
  ('क्रीडा', 'krida', 4),
  ('मनोरंजन', 'manoranjan', 5),
  ('तंत्रज्ञान', 'tantradnyan', 6),
  ('जग', 'jag', 7),
  ('संपादकीय', 'sampadkiya', 8),
  ('खान्देश', 'khandesh', 9),
  ('साप्ताहिक', 'saptahik', 10),
  ('छोट्या बातम्या', 'chotya-batamya', 11)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- SEED: Default breaking news
-- ============================================================
INSERT INTO breaking_news (text, is_active, display_order) VALUES
  ('जैतपूर गावठाणातील अतिक्रमणावर कारवाईचा प्रश्न अनुत्तरित; तक्रारदारांचा प्रशासनावर गंभीर आरोप', true, 1),
  ('तन्हाड कसबेत भीषण आग; विधवा महिलेसह दोन कुटुंबांचा संसार राख', true, 2),
  ('तालुका पोलिसांची मोठी कारवाई; पशुधन चोरी करणारी टोळी जेरबंद', true, 3)
ON CONFLICT DO NOTHING;
