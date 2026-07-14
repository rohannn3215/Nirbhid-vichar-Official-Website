
CREATE TABLE IF NOT EXISTS poster_news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL,
  headline text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE poster_news ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_poster_news" ON poster_news FOR SELECT
  TO anon, authenticated USING (true);

CREATE POLICY "insert_poster_news" ON poster_news FOR INSERT
  TO authenticated WITH CHECK (true);

CREATE POLICY "update_poster_news" ON poster_news FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "delete_poster_news" ON poster_news FOR DELETE
  TO authenticated USING (true);
