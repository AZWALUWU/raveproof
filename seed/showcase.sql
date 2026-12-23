-- Permanent showcase workspace behind the live wall (/w/fern-and-field) and the embed demo (/embed-demo).
-- Safe to re-run: fixed IDs, children are replaced together with the parent rows.
INSERT OR REPLACE INTO users (id, email, password_hash, password_salt, created_at)
VALUES ('user_showcase', 'showcase@raveproof.system', '', '', CAST(strftime('%s','now') AS INTEGER) * 1000);

INSERT OR REPLACE INTO workspaces (id, user_id, name, slug, brand_name, website, logo_url, accent, plan, is_demo, expires_at, created_at)
VALUES ('ws_showcase', 'user_showcase', 'Fern & Field (Showcase)', 'fern-and-field-showcase', 'Fern & Field',
  'https://fern-and-field.example', '', '#C96F4A', 'agency', 0, NULL, CAST(strftime('%s','now') AS INTEGER) * 1000);

INSERT OR REPLACE INTO forms (id, workspace_id, title, slug, prompt, intro, thank_you, created_at)
VALUES ('form_fern', 'ws_showcase', 'Share your Fern & Field story', 'fern-and-field-story',
  'What did you love about your class or order?',
  'It takes about a minute. Your words might be featured on our wall of love.',
  'Thank you! We will read this with our morning coffee.', CAST(strftime('%s','now') AS INTEGER) * 1000);

INSERT OR REPLACE INTO walls (id, workspace_id, title, slug, headline, subheadline, theme, accent, show_stars, cta_label, cta_url, footer, hide_branding, created_at, updated_at)
VALUES
  ('wall_fern', 'ws_showcase', 'Wall of Love', 'fern-and-field', 'Kind words from our studio table',
   'Pottery classes, custom tableware and slow-made ceramics from Yogyakarta — in our students’ and clients’ own words.',
   'light', '#C96F4A', 1, 'Book a pottery class', 'https://fern-and-field.example/classes',
   'Fern & Field · Handmade ceramics & pottery classes', 0,
   CAST(strftime('%s','now') AS INTEGER) * 1000, CAST(strftime('%s','now') AS INTEGER) * 1000),
  ('wall_fern_stories', 'ws_showcase', 'Studio Stories', 'fern-and-field-stories', 'Slow mornings, muddy hands, happy students',
   'Notes from six years of teaching wheel throwing and hand-building in a small studio garden.',
   'editorial', '#3F6B5A', 1, '', '', 'Fern & Field · Yogyakarta', 0,
   CAST(strftime('%s','now') AS INTEGER) * 1000, CAST(strftime('%s','now') AS INTEGER) * 1000);

DELETE FROM analytics_daily WHERE workspace_id = 'ws_showcase';
INSERT INTO analytics_daily (workspace_id, day, type, count)
SELECT 'ws_showcase', strftime('%Y-%m-%d','now', '-' || d || ' days'), t.type,
  CASE t.type
    WHEN 'wall_view' THEN 46 - d * 2
    WHEN 'widget_load' THEN 24 - d
    WHEN 'cta_click' THEN 7 - (d / 2)
    WHEN 'form_view' THEN 12 - (d / 3)
    ELSE 4 - (d / 5)
  END
FROM (WITH RECURSIVE cnt(d) AS (SELECT 0 UNION ALL SELECT d + 1 FROM cnt WHERE d < 13) SELECT d FROM cnt) AS days
CROSS JOIN (
  SELECT 'wall_view' AS type UNION ALL SELECT 'widget_load' UNION ALL SELECT 'cta_click'
  UNION ALL SELECT 'form_view' UNION ALL SELECT 'form_submit'
) AS t;

DELETE FROM testimonials WHERE workspace_id = 'ws_showcase';
INSERT INTO testimonials (id, workspace_id, form_id, author_name, author_role, author_company, avatar_url, quote, rating, video_url, source, status, featured, tags, created_at, updated_at) VALUES
('sc_t01', 'ws_showcase', 'form_fern', 'Anindya Kirana', 'Pottery student', '', '', 'I walked in with zero art skills and left with a mug I actually use every morning. The teachers are patient, funny, and somehow know exactly when to step in.', 5, '', 'form', 'approved', 1, 'classes', CAST(strftime('%s','now') AS INTEGER) * 1000 - 2 * 86400000, CAST(strftime('%s','now') AS INTEGER) * 1000 - 2 * 86400000),
('sc_t02', 'ws_showcase', 'form_fern', 'Bagas Wicaksono', 'Café owner', 'Kopi Lembah', '', 'We ordered 120 custom cups for our new café. Every single one feels slightly different, which is exactly why our customers keep asking where we got them.', 5, '', 'form', 'approved', 1, 'wholesale,custom', CAST(strftime('%s','now') AS INTEGER) * 1000 - 4 * 86400000, CAST(strftime('%s','now') AS INTEGER) * 1000 - 4 * 86400000),
('sc_t03', 'ws_showcase', 'form_fern', 'Kirana Larasati', 'Bride-to-be', '', '', 'My partner and I made our wedding favours in one Saturday workshop. The studio made the whole afternoon feel easy and special.', 5, 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'form', 'approved', 0, 'workshop', CAST(strftime('%s','now') AS INTEGER) * 1000 - 7 * 86400000, CAST(strftime('%s','now') AS INTEGER) * 1000 - 7 * 86400000),
('sc_t04', 'ws_showcase', 'form_fern', 'Bimo Aditya', 'Graphic designer', '', '', 'Best screen-free Sunday I have had in years. There is something grounding about shaping clay with your hands while the rain pours outside.', 5, '', 'form', 'approved', 0, 'classes', CAST(strftime('%s','now') AS INTEGER) * 1000 - 9 * 86400000, CAST(strftime('%s','now') AS INTEGER) * 1000 - 9 * 86400000),
('sc_t05', 'ws_showcase', 'form_fern', 'Sinta Maharani', 'Interior stylist', '', '', 'I have sourced tableware for three client projects from Fern & Field. The glaze colours are quietly stunning and the finish is impeccable.', 5, '', 'form', 'approved', 0, 'tableware,interiors', CAST(strftime('%s','now') AS INTEGER) * 1000 - 12 * 86400000, CAST(strftime('%s','now') AS INTEGER) * 1000 - 12 * 86400000),
('sc_t06', 'ws_showcase', 'form_fern', 'Reza Pahlevi', 'Father of two', '', '', 'Took my kids to the family hand-building session. They were muddy and proud, and we now have a shelf of lopsided, beloved bowls.', 5, '', 'form', 'approved', 0, 'family', CAST(strftime('%s','now') AS INTEGER) * 1000 - 15 * 86400000, CAST(strftime('%s','now') AS INTEGER) * 1000 - 15 * 86400000),
('sc_t07', 'ws_showcase', 'form_fern', 'Adelaide Chen', 'Travel writer', '', '', 'I stumbled on a drop-in class while passing through town and ended up staying three hours. It was the highlight of my trip.', 5, '', 'form', 'approved', 0, 'drop-in', CAST(strftime('%s','now') AS INTEGER) * 1000 - 19 * 86400000, CAST(strftime('%s','now') AS INTEGER) * 1000 - 19 * 86400000),
('sc_t08', 'ws_showcase', 'form_fern', 'Yuni Astuti', 'Restaurant owner', 'Toko Rasa', '', 'The hand-thrown plates handle daily restaurant wear and still look like art. Orders arrive on time and packed like treasure.', 5, '', 'form', 'approved', 0, 'wholesale', CAST(strftime('%s','now') AS INTEGER) * 1000 - 24 * 86400000, CAST(strftime('%s','now') AS INTEGER) * 1000 - 24 * 86400000),
('sc_t09', 'ws_showcase', 'form_fern', 'Galih Pratama', 'University student', '', '', 'Bought a tea set for my mother’s birthday. She cried. I am already saving up for the next workshop.', 5, '', 'form', 'approved', 0, 'gift', CAST(strftime('%s','now') AS INTEGER) * 1000 - 29 * 86400000, CAST(strftime('%s','now') AS INTEGER) * 1000 - 29 * 86400000),
('sc_t10', 'ws_showcase', 'form_fern', 'Larasati Putri', 'HR manager', 'Ruang Kerja', '', 'We booked a team day for 14 people. Everyone left relaxed and genuinely proud of what they made. Best team-building we have done.', 4, '', 'form', 'approved', 0, 'team event', CAST(strftime('%s','now') AS INTEGER) * 1000 - 35 * 86400000, CAST(strftime('%s','now') AS INTEGER) * 1000 - 35 * 86400000),
('sc_t11', 'ws_showcase', 'form_fern', 'Dhani Prakoso', 'Ceramics enthusiast', '', '', 'Fair prices for real handmade work, and the studio dog is the best greeter in the city.', 5, '', 'form', 'approved', 0, 'studio', CAST(strftime('%s','now') AS INTEGER) * 1000 - 44 * 86400000, CAST(strftime('%s','now') AS INTEGER) * 1000 - 44 * 86400000);
