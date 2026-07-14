-- Add page_images array to news_pdfs for newspaper page-by-page reading
ALTER TABLE news_pdfs ADD COLUMN IF NOT EXISTS page_images text[] NOT NULL DEFAULT '{}';
