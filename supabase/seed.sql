-- GLOBAL ISLAMIC — Curated Luxury Seed Data
-- Run after 20261217000001_initial_schema.sql

insert into public.categories (name, slug, description, editorial_tagline, image_url, display_order, is_featured, seo_title, seo_description)
values
  (
    'Islamic Wall Arts',
    'islamic-wall-arts',
    'Monumental monochrome compositions crafted for contemporary architectural residences and sanctuaries.',
    'ARCHITECTURAL MONOCHROME EDITIONS',
    '/images/hero-interior.jpg',
    1,
    true,
    'Islamic Wall Arts | GLOBAL ISLAMIC',
    'Explore museum-grade monochrome Islamic wall art designed for luxury interiors.'
  ),
  (
    'Ayatul Kursi Collection',
    'ayatul-kursi-collection',
    'The Verse of the Throne rendered in classical Thuluth and geometric Kufic scripts on archival cotton rag.',
    'THE VERSE OF THE THRONE',
    '/images/ayatul-kursi-gallery.jpg',
    2,
    true,
    'Ayatul Kursi Collection | GLOBAL ISLAMIC',
    'Timeless Ayatul Kursi framed calligraphy in strict black and white luxury editions.'
  ),
  (
    'Surah Al-Fatiha Collection',
    'surah-al-fatiha-collection',
    'The Opening Chapter composed with balanced rhythm, deep charcoal grounds, and museum framing.',
    'THE OPENING CHAPTER',
    '/images/surah-fatiha-frame.jpg',
    3,
    true,
    'Surah Al-Fatiha Collection | GLOBAL ISLAMIC',
    'Minimalist Surah Al-Fatiha calligraphy frames for serene living spaces.'
  ),
  (
    'Allah & Muhammad Calligraphy',
    'allah-muhammad-calligraphy',
    'Balanced diptychs celebrating sacred names through stark contrast and sculptural spacing.',
    'SACRED DIPTYCH STUDIES',
    '/images/allah-muhammad-diptych.jpg',
    4,
    true,
    'Allah & Muhammad Calligraphy | GLOBAL ISLAMIC',
    'Paired Allah and Muhammad calligraphy frames in gallery monochrome.'
  ),
  (
    'Quranic Verses',
    'quranic-verses',
    'Curated verses of patience, gratitude, and light—translated into timeless gallery editions.',
    'VERSES OF LIGHT & STILLNESS',
    '/images/quranic-triptych.jpg',
    5,
    true,
    'Quranic Verses Wall Art | GLOBAL ISLAMIC',
    'Contemporary Quranic verse wall frames with archival museum glass.'
  ),
  (
    'Arabic Calligraphy',
    'arabic-calligraphy',
    'Master studies in Diwani, Thuluth, and Square Kufic by classical calligraphers.',
    'CLASSICAL & MODERN SCRIPTS',
    '/images/brand-story-interior.jpg',
    6,
    true,
    'Arabic Calligraphy Art | GLOBAL ISLAMIC',
    'Hand-composed Arabic calligraphy editions in black and white.'
  ),
  (
    'Islamic Home Décor',
    'islamic-home-decor',
    'Architectural reliefs, sculptural calligraphic objects, and monochrome interior accents.',
    'SCULPTURAL OBJECTS & RELIEFS',
    '/images/islamic-decor-sculpture.jpg',
    7,
    true,
    'Islamic Home Décor | GLOBAL ISLAMIC',
    'Minimalist Islamic home décor, architectural reliefs, and tabletop pieces.'
  ),
  (
    'Customized Islamic Frames',
    'customized-islamic-frames',
    'Bespoke commissions tailored to your wall dimensions, preferred verses, and family names.',
    'BESPOKE ATELIER COMMISSIONS',
    '/images/custom-atelier.jpg',
    8,
    true,
    'Customized Islamic Frames | GLOBAL ISLAMIC',
    'Commission custom Arabic calligraphy and bespoke Islamic frames.'
  )
on conflict (slug) do nothing;

with cat as (
  select id, slug from public.categories
)
insert into public.products (
  category_id, name, slug, arabic_title, short_description, description,
  price, compare_at_price, sku, stock_quantity, is_customizable,
  is_best_seller, is_featured, frame_sizes, frame_colors,
  materials, dimensions_summary, weight_kg, delivery_estimate, specifications,
  seo_title, seo_description
)
values
  (
    (select id from cat where slug = 'ayatul-kursi-collection'),
    'Ayatul Kursi — Obsidian Thuluth Edition',
    'ayatul-kursi-obsidian-thuluth',
    'آيَةُ الْكُرْسِيّ',
    'Monumental Thuluth calligraphy set against matte obsidian cotton rag in an anodized matte black frame.',
    'Hand-composed in classical Thuluth script, this gallery edition pairs profound spiritual presence with restrained architectural minimalism. Printed on 310gsm Hahnemühle museum cotton rag with deep carbon pigment inks and sealed beneath anti-reflective museum glass.',
    14900.00,
    18500.00,
    'GI-AK-001',
    24,
    true,
    true,
    true,
    '[{"label":"24 × 36 in","dimensions":"60 × 90 cm","priceDelta":0},{"label":"32 × 48 in","dimensions":"80 × 120 cm","priceDelta":5500},{"label":"40 × 60 in","dimensions":"100 × 150 cm","priceDelta":11000}]'::jsonb,
    '[{"name":"Matte Obsidian Black","hex":"#000000"},{"name":"Gallery White Oak","hex":"#F8F8F8"}]'::jsonb,
    '310gsm Archival Cotton Rag, Carbon Pigment Ink, Anodized Aluminum Frame, Anti-Reflective UV Glass',
    '24 × 36 in (Customizable up to 40 × 60 in)',
    4.80,
    '5–7 business days worldwide',
    '{"Script":"Classical Thuluth","Paper":"310gsm Museum Cotton Rag","Frame Profile":"18mm Architectural Matte Black","Glazing":"99% UV-Filtering Gallery Acrylic","Mounting":"Concealed French Cleat Included"}'::jsonb,
    'Ayatul Kursi Obsidian Thuluth Edition | GLOBAL ISLAMIC',
    'Monumental black-and-white Ayatul Kursi framed wall art in classical Thuluth calligraphy.'
  ),
  (
    (select id from cat where slug = 'allah-muhammad-calligraphy'),
    'Allah & Muhammad — Sacred Kufic Diptych',
    'allah-muhammad-sacred-kufic-diptych',
    'الله • محمد',
    'Matched pair of architectural monochrome frames featuring geometric Kufic calligraphy on archival off-white.',
    'Designed as a disciplined diptych for main living rooms and entry foyers, the sacred names of Allah and Prophet Muhammad (peace be upon him) are rendered in razor-sharp geometric Kufic with balanced negative space.',
    16500.00,
    19900.00,
    'GI-AM-002',
    18,
    false,
    true,
    true,
    '[{"label":"18 × 24 in (Pair)","dimensions":"45 × 60 cm × 2","priceDelta":0},{"label":"24 × 32 in (Pair)","dimensions":"60 × 80 cm × 2","priceDelta":4800},{"label":"30 × 40 in (Pair)","dimensions":"75 × 100 cm × 2","priceDelta":9500}]'::jsonb,
    '[{"name":"Matte Black Frame","hex":"#000000"},{"name":"Charcoal Ash","hex":"#111111"}]'::jsonb,
    '310gsm Archival Paper, Matte Black Ash Wood Frame, Acid-Free Conservation Mat',
    'Set of 2 Frames — 18 × 24 in each',
    6.20,
    '5–7 business days worldwide',
    '{"Script":"Square Geometric Kufic","Edition":"Matched Two-Piece Diptych","Matting":"8-Ply Conservation Museum Mat","Frame":"Hand-Finished Matte Black Ash"}'::jsonb,
    'Allah & Muhammad Sacred Kufic Diptych | GLOBAL ISLAMIC',
    'Luxury paired Allah & Muhammad black and white calligraphy frames.'
  ),
  (
    (select id from cat where slug = 'surah-al-fatiha-collection'),
    'Surah Al-Fatiha — Noir Linen Vertical Frame',
    'surah-al-fatiha-noir-linen',
    'سُورَةُ الْفَاتِحَة',
    'The Opening Chapter composed in serene vertical flow on deep charcoal cotton stock.',
    'An understated vertical statement celebrating Surah Al-Fatiha. Each stroke is balanced for quiet contemplation, floating within a recessed shadow-gap gallery frame.',
    12900.00,
    15500.00,
    'GI-SF-003',
    15,
    true,
    true,
    true,
    '[{"label":"20 × 30 in","dimensions":"50 × 75 cm","priceDelta":0},{"label":"28 × 42 in","dimensions":"70 × 105 cm","priceDelta":4500}]'::jsonb,
    '[{"name":"Matte Black Shadow Frame","hex":"#000000"}]'::jsonb,
    'Textured Charcoal Cotton Board, Archival White Pigment, Shadow-Gap Hardwood Frame',
    '20 × 30 in Vertical Gallery Format',
    3.90,
    '5–7 business days worldwide',
    '{"Script":"Contemporary Naskh-Thuluth","Finish":"Shadow-Gap Recessed Mount","Backing":"Acid-Free Archival Foamcore","Origin":"Global Islamic Atelier"}'::jsonb,
    'Surah Al-Fatiha Noir Linen Frame | GLOBAL ISLAMIC',
    'Minimalist Surah Al-Fatiha Islamic wall art in deep monochrome.'
  ),
  (
    (select id from cat where slug = 'quranic-verses'),
    'Sabr & Shukr — Architectural Triptych Set',
    'sabr-shukr-architectural-triptych',
    'فَاصْبِرْ صَبْرًا جَمِيلًا',
    'Three-panel minimalist Quranic reflection curated for grand living spaces and Majlis interiors.',
    'A rhythmic three-part study uniting Quranic verses of patience, gratitude, and divine light. Engineered for dramatic symmetry above sofas, stone mantels, and dining consoles.',
    24500.00,
    29500.00,
    'GI-QV-004',
    10,
    true,
    true,
    true,
    '[{"label":"16 × 24 in (Set of 3)","dimensions":"40 × 60 cm × 3","priceDelta":0},{"label":"24 × 36 in (Set of 3)","dimensions":"60 × 90 cm × 3","priceDelta":8500}]'::jsonb,
    '[{"name":"Matte Obsidian Black","hex":"#000000"},{"name":"Brushed Slate","hex":"#111111"}]'::jsonb,
    'Museum Cotton Canvas & Paper, Solid Timber Frame, Gallery Hanging Hardware',
    'Set of 3 Frames — 16 × 24 in each',
    8.50,
    '6–8 business days worldwide',
    '{"Panels":"3 Coordinated Framed Editions","Script":"Modern Diwani & Thuluth","Spacing Guide":"Included 1:1 Wall Template"}'::jsonb,
    'Sabr & Shukr Architectural Triptych | GLOBAL ISLAMIC',
    'Three-panel luxury black and white Quranic wall art triptych.'
  ),
  (
    (select id from cat where slug = 'islamic-wall-arts'),
    'Surah An-Nur (Light Upon Light) — Panoramic Edition',
    'surah-an-nur-panoramic',
    'نُورٌ عَلَىٰ نُورٍ',
    'Wide-format architectural calligraphy capturing Ayah An-Nur in razor-sharp monochrome contrast.',
    'Crafted as a horizontal anchor for minimalist bedrooms, libraries, and executive lounges. High-density matte black canvas absorbs ambient glare while stark white calligraphy commands attention.',
    18900.00,
    22000.00,
    'GI-WA-005',
    12,
    true,
    false,
    true,
    '[{"label":"48 × 24 in","dimensions":"120 × 60 cm","priceDelta":0},{"label":"60 × 30 in","dimensions":"150 × 75 cm","priceDelta":6500}]'::jsonb,
    '[{"name":"Matte Black Aluminum","hex":"#000000"}]'::jsonb,
    'Archival Matte Canvas, Solid Black Aluminum Float Frame',
    '48 × 24 in Panoramic',
    5.40,
    '5–7 business days worldwide',
    '{"Format":"Panoramic Float Frame","Script":"Minimalist Thuluth","Care":"Dry Microfiber Dusting"}'::jsonb,
    'Surah An-Nur Panoramic Calligraphy | GLOBAL ISLAMIC',
    'Panoramic monochrome Light Upon Light Islamic wall art.'
  ),
  (
    (select id from cat where slug = 'islamic-home-decor'),
    'Al-Mizan — Geometric Mashrabiya Relief & Monolith',
    'al-mizan-mashrabiya-relief',
    'الْمِيزَان',
    'Sculptural architectural wall relief paired with minimalist matte black tabletop calligraphy.',
    'Beyond framed prints, Al-Mizan brings tactile Islamic geometry into modern consoles and entryways. Precision-milled matte composite relief with architectural shadow depth.',
    11500.00,
    null,
    'GI-HD-006',
    14,
    false,
    false,
    true,
    '[{"label":"24 × 24 in Relief","dimensions":"60 × 60 × 3 cm","priceDelta":0},{"label":"36 × 36 in Relief","dimensions":"90 × 90 × 3.5 cm","priceDelta":5000}]'::jsonb,
    '[{"name":"Chalk White Relief","hex":"#F8F8F8"},{"name":"Obsidian Matte","hex":"#111111"}]'::jsonb,
    'High-Density Architectural Mineral Composite, Hand-Sanded Matte Finish',
    '24 × 24 in Sculptural Relief',
    6.80,
    '7–10 business days worldwide',
    '{"Depth":"30mm Layered Relief","Finish":"Ultra-Matte Mineral Sealant","Installation":"Flush Steel Cleat System"}'::jsonb,
    'Al-Mizan Geometric Relief | GLOBAL ISLAMIC',
    'Minimalist black and white Islamic architectural home decor.'
  ),
  (
    (select id from cat where slug = 'arabic-calligraphy'),
    'Bismillah — Continuous Flow Study No. 04',
    'bismillah-continuous-flow-04',
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    'Single-stroke calligraphic study celebrating negative space and serene movement.',
    'An homage to minimalist editorial typography and classical Arabic ink mastery. Printed on crisp white archival cotton paper with razor-clean black pigment.',
    9800.00,
    12000.00,
    'GI-AC-007',
    30,
    true,
    false,
    true,
    '[{"label":"18 × 24 in","dimensions":"45 × 60 cm","priceDelta":0},{"label":"24 × 36 in","dimensions":"60 × 90 cm","priceDelta":3200}]'::jsonb,
    '[{"name":"Matte Black Frame","hex":"#000000"},{"name":"Pure White Gallery Frame","hex":"#FFFFFF"}]'::jsonb,
    '310gsm Museum Etching Paper, Solid Timber Frame',
    '18 × 24 in',
    2.90,
    '4–6 business days worldwide',
    '{"Script":"Freehand Contemporary Jali Diwani","Paper":"Pure White Cotton Etching","Edition":"Open Atelier Series"}'::jsonb,
    'Bismillah Continuous Flow Study | GLOBAL ISLAMIC',
    'Minimalist black-on-white Bismillah Arabic calligraphy frame.'
  ),
  (
    (select id from cat where slug = 'customized-islamic-frames'),
    'Bespoke Family Sanctuary Commission',
    'bespoke-family-sanctuary-commission',
    'بَارَكَ اللَّهُ لَكُمَا',
    'Custom-commissioned Arabic calligraphy featuring your chosen Quranic verse, Nikah date, or family name.',
    'Collaborate directly with our master calligrapher to craft an heirloom monochrome artwork tailored to your interior dimensions. Includes two digital calligraphic proofs prior to archival production and museum framing.',
    21900.00,
    null,
    'GI-CU-008',
    99,
    true,
    false,
    true,
    '[{"label":"24 × 36 in","dimensions":"60 × 90 cm","priceDelta":0},{"label":"36 × 48 in","dimensions":"90 × 120 cm","priceDelta":7500},{"label":"Custom Oversize (Up to 60 in)","dimensions":"Tailored to Space","priceDelta":14000}]'::jsonb,
    '[{"name":"Obsidian Black Ground","hex":"#000000"},{"name":"Pure White Gallery Ground","hex":"#FFFFFF"}]'::jsonb,
    'Original Digital & Ink Proofing, 310gsm Archival Cotton, Custom Hardwood Museum Frame',
    'Custom Dimensions (Starts at 24 × 36 in)',
    5.00,
    '10–14 business days (includes proof approval)',
    '{"Consultation":"1-on-1 Calligrapher Proofing","Proof Rounds":"2 Revisions Included","Certificate":"Signed Atelier Authenticity Card"}'::jsonb,
    'Bespoke Family Sanctuary Commission | GLOBAL ISLAMIC',
    'Commission custom Islamic calligraphy and personalized wall frames.'
  )
on conflict (slug) do nothing;

-- Primary & secondary images for seeded products
insert into public.product_images (product_id, image_url, alt_text, sort_order, is_primary)
select p.id, v.image_url, v.alt_text, v.sort_order, v.is_primary
from (
  values
    ('ayatul-kursi-obsidian-thuluth', '/images/ayatul-kursi-gallery.jpg', 'Ayatul Kursi Obsidian Thuluth framed calligraphy close-up', 0, true),
    ('ayatul-kursi-obsidian-thuluth', '/images/hero-interior.jpg', 'Ayatul Kursi wall art styled in minimalist living room', 1, false),
    ('allah-muhammad-sacred-kufic-diptych', '/images/allah-muhammad-diptych.jpg', 'Allah and Muhammad framed monochrome diptych', 0, true),
    ('allah-muhammad-sacred-kufic-diptych', '/images/hero-interior.jpg', 'Diptych scale reference in modern residence', 1, false),
    ('surah-al-fatiha-noir-linen', '/images/surah-fatiha-frame.jpg', 'Surah Al-Fatiha vertical noir linen wall frame', 0, true),
    ('surah-al-fatiha-noir-linen', '/images/brand-story-interior.jpg', 'Surah Al-Fatiha styled in quiet reading sanctuary', 1, false),
    ('sabr-shukr-architectural-triptych', '/images/quranic-triptych.jpg', 'Three-panel Quranic verse architectural triptych', 0, true),
    ('sabr-shukr-architectural-triptych', '/images/hero-interior.jpg', 'Monochrome living space installation', 1, false),
    ('surah-an-nur-panoramic', '/images/brand-story-interior.jpg', 'Surah An-Nur panoramic horizontal frame', 0, true),
    ('al-mizan-mashrabiya-relief', '/images/islamic-decor-sculpture.jpg', 'Al-Mizan geometric relief and tabletop calligraphy object', 0, true),
    ('bismillah-continuous-flow-04', '/images/allah-muhammad-diptych.jpg', 'Bismillah monochrome minimalist calligraphy print', 0, true),
    ('bespoke-family-sanctuary-commission', '/images/custom-atelier.jpg', 'Global Islamic bespoke calligraphy atelier desk', 0, true)
) as v(slug, image_url, alt_text, sort_order, is_primary)
join public.products p on p.slug = v.slug
where not exists (
  select 1 from public.product_images pi where pi.product_id = p.id
);

-- Seed verified customer reviews
insert into public.reviews (product_id, author_name, author_location, rating, title, comment, image_url, is_verified_purchase, is_approved)
select p.id, v.author_name, v.author_location, v.rating, v.title, v.comment, v.image_url, true, true
from (
  values
    ('ayatul-kursi-obsidian-thuluth', 'Amina Al-Mansoor', 'Dubai, UAE', 5, 'Museum presence in our living room', 'The depth of the matte obsidian paper and crisp white Thuluth lettering transformed our main Majlis. Feels like a private gallery installation.', '/images/hero-interior.jpg'),
    ('allah-muhammad-sacred-kufic-diptych', 'Tariq Rahman', 'London, UK', 5, 'Architectural precision', 'Zero visual noise—just pure black, crisp archival white, and extraordinary craftsmanship. Packaging arrived ready for wall mounting.', '/images/allah-muhammad-diptych.jpg'),
    ('surah-al-fatiha-noir-linen', 'Zainab Siddiqui', 'Mumbai, India', 5, 'Serene and deeply spiritual', 'We wanted Islamic wall art that matched our monochrome minimalist interior without gold glitter. Global Islamic nailed every millimeter.', '/images/surah-fatiha-frame.jpg'),
    ('sabr-shukr-architectural-triptych', 'Omar Farooq', 'Toronto, Canada', 5, 'Worth every penny', 'The included hanging template made aligning all three panels effortless. Anti-reflective glass has zero glare even facing large windows.', '/images/quranic-triptych.jpg')
) as v(slug, author_name, author_location, rating, title, comment, image_url)
join public.products p on p.slug = v.slug
where not exists (
  select 1 from public.reviews r where r.product_id = p.id and r.author_name = v.author_name
);

-- Seed promotional coupons
insert into public.coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, is_active)
values
  ('ATELIER10', '10% courtesy privilege on gallery editions', 'percentage', 10, 5000, 5000, true),
  ('WELCOME1000', '₹1,000 off first residence collection order', 'fixed', 1000, 10000, null, true)
on conflict (code) do nothing;
