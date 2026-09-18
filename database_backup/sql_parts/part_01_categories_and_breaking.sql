-- PART 01: Categories & Breaking News (with ON CONFLICT DO NOTHING)

-- Categories (7 rows)
INSERT INTO categories (id, name, slug, display_order, created_at) VALUES ('79d2c4d7-c56a-4d84-9915-2596c723e05a', 'गुन्हेगारी', 'gunhegari', 8, '2026-07-14T06:00:22.489971+00:00') ON CONFLICT DO NOTHING;
INSERT INTO categories (id, name, slug, display_order, created_at) VALUES ('87c01f13-175c-4ac0-9e83-5d9d349c4b7c', 'मुख्य बातम्या', 'mukhy-batamya', 1, '2026-07-09T05:45:57.960114+00:00') ON CONFLICT DO NOTHING;
INSERT INTO categories (id, name, slug, display_order, created_at) VALUES ('606e1c9a-0231-4854-874f-ccc5124bf6cf', 'राजकारण', 'rajkaran', 2, '2026-07-09T05:45:57.960114+00:00') ON CONFLICT DO NOTHING;
INSERT INTO categories (id, name, slug, display_order, created_at) VALUES ('735cf6ff-6a61-4934-bd59-e4cfad6d673e', 'मुख्यपृष्ठ', 'mukhyaprastha', 0, '2026-07-09T05:45:57.960114+00:00') ON CONFLICT DO NOTHING;
INSERT INTO categories (id, name, slug, display_order, created_at) VALUES ('e66aa9bd-990a-467e-b1a6-280800396e62', 'संपादकीय', 'sampadkiya', 8, '2026-07-09T05:45:57.960114+00:00') ON CONFLICT DO NOTHING;
INSERT INTO categories (id, name, slug, display_order, created_at) VALUES ('b40fb925-9281-439f-8db9-608032d7e823', 'साप्ताहिक', 'saptahik', 10, '2026-07-09T05:45:57.960114+00:00') ON CONFLICT DO NOTHING;
INSERT INTO categories (id, name, slug, display_order, created_at) VALUES ('62908441-631e-41d5-b165-892665be9d4c', 'व्यवसाय', 'vyavsay', 3, '2026-07-09T05:45:57.960114+00:00') ON CONFLICT DO NOTHING;

-- Breaking News (3 rows)
INSERT INTO breaking_news (id, text, is_active, display_order, created_at) VALUES ('8608e6cd-2346-4d95-a0cb-9c4367e66401', 'जैतपूर गावठाणातील अतिक्रमणावर कारवाईचा प्रश्न अनुत्तरित; तक्रारदारांचा प्रशासनावर गंभीर आरोप', true, 1, '2026-07-09T05:45:57.960114+00:00') ON CONFLICT DO NOTHING;
INSERT INTO breaking_news (id, text, is_active, display_order, created_at) VALUES ('6d2c2202-880d-4829-b61a-ad8dfb2547ab', 'तन्हाड कसबेत भीषण आग; विधवा महिलेसह दोन कुटुंबांचा संसार राख', true, 2, '2026-07-09T05:45:57.960114+00:00') ON CONFLICT DO NOTHING;
INSERT INTO breaking_news (id, text, is_active, display_order, created_at) VALUES ('a9b5f5e5-ec06-4564-bf07-1f4015f51a6a', 'तालुका पोलिसांची मोठी कारवाई; पशुधन चोरी करणारी टोळी जेरबंद', true, 3, '2026-07-09T05:45:57.960114+00:00') ON CONFLICT DO NOTHING;
