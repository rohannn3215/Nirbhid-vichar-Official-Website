-- Supabase SQL Migration
-- Run these SQL statements in your Supabase dashboard SQL Editor:

-- 1. Add category_ids text array column to articles table
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS category_ids text[] DEFAULT '{}';

-- 2. Populate category_ids with the existing category_id value for all current articles
UPDATE public.articles
SET category_ids = ARRAY[category_id]
WHERE category_id IS NOT NULL AND (category_ids IS NULL OR cardinality(category_ids) = 0);
