/*
# Add summary and views columns to poster_news

1. Modified Tables
- `poster_news`
  - Add `summary` (text, nullable) — optional short description for the poster news card.
  - Add `views` (integer, not null, default 0) — view counter for each poster news item.
2. Security
- No RLS policy changes; existing policies remain intact.
3. Notes
- Both columns are additive and safe; no data loss.
- `views` defaults to 0 so existing rows get a sensible starting value.
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'poster_news' AND column_name = 'summary') THEN
    ALTER TABLE poster_news ADD COLUMN summary text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'poster_news' AND column_name = 'views') THEN
    ALTER TABLE poster_news ADD COLUMN views integer NOT NULL DEFAULT 0;
  END IF;
END $$;
