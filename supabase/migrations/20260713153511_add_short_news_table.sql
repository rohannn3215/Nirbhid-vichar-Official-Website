-- Short news table for Inshorts-style short news items
CREATE TABLE IF NOT EXISTS short_news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  headline text NOT NULL,
  summary text NOT NULL,
  image_url text,
  source text,
  is_active boolean NOT NULL DEFAULT true,
  display_order int NOT NULL DEFAULT 0,
  views int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE short_news ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_short_news" ON short_news FOR SELECT
  TO anon, authenticated USING (true);
CREATE POLICY "insert_short_news" ON short_news FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "update_short_news" ON short_news FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_short_news" ON short_news FOR DELETE
  TO authenticated USING (true);

-- Seed a few dummy short news items
INSERT INTO short_news (headline, summary, image_url, source, is_active, display_order)
VALUES
  ('महाराष्ट्रात पाऊस आळी उरली नाही', 'महाराष्ट्रातील अनेक भागांमध्ये पावसाळ्याची सुरुवात झाली असून उर्वरित भागातही लवकरच पाऊस सुरू होण्याची शक्यता आहे.', 'https://images.pexels.com/photos/1118873/pexels-photo-1118873.jpeg?auto=compress&cs=tinysrgb&w=800', 'वातावरण खाते', true, 0),
  ('शेअर बाजारात घसरण', 'आज शेअर बाजारात सेन्सेक्स आणि निफ्टी दोन्ही घसरले. गुंतवणूकदारांनी सतर्कता बाळगण्याचे आवाहन केले आहे.', 'https://images.pexels.com/photos/534216/pexels-photo-534216.jpeg?auto=compress&cs=tinysrgb&w=800', 'आर्थिक वृत्त', true, 1),
  ('क्रिकेटमध्ये भारताचा विजय', 'भारतीय क्रिकेट संघाने आजच्या सामन्यात दमदार विजय मिळवला. खेळाडूंच्या उत्कृष्ट कामगिरीमुळे संघाला विजय मिळवता आला.', 'https://images.pexels.com/photos/36917/pexels-photo-36917.jpeg?auto=compress&cs=tinysrgb&w=800', 'क्रीडा वृत्त', true, 2),
  ('नवीन शिक्षण धोरणाची घोषणा', 'राज्य सरकारने नवीन शिक्षण धोरणाची घोषणा केली. यामुळे विद्यार्थ्यांना अनेक सवलती मिळणार असल्याचे म्हटले आहे.', 'https://images.pexels.com/photos/207692/pexels-photo-207692.jpeg?auto=compress&cs=tinysrgb&w=800', 'शिक्षण वृत्त', true, 3),
  ('तंत्रज्ञानात नवीन क्रांती', 'कृत्रिम बुद्धिमत्तेमुळे तंत्रज्ञान क्षेत्रात मोठी क्रांती घडून येत असून नवीन संधी निर्माण होत आहेत.', 'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=800', 'तंत्रज्ञान', true, 4)
ON CONFLICT DO NOTHING;
