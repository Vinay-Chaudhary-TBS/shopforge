-- V3__bulk_catalog.sql
-- Bulk load-test data. Relies on V2 categories by slug.

-- New top-level categories (do NOT duplicate V2's electronics/apparel/home)
INSERT INTO categories (id, name, slug, description, parent_id, sort_order, active)
SELECT gen_random_uuid(), v.name, v.slug, v.description,
       (SELECT id FROM categories WHERE slug = 'all-products'),
       v.sort_order, TRUE
FROM (VALUES
    ('Sports & Outdoors','sports-outdoors','Fitness and outdoor gear',40),
    ('Books',            'books',          'Books and magazines',     50),
    ('Beauty',           'beauty',         'Personal care',           60),
    ('Toys & Games',     'toys-games',     'Fun for all ages',        70),
    ('Automotive',       'automotive',     'Car accessories',         80)
) AS v(name, slug, description, sort_order)
ON CONFLICT (slug) DO NOTHING;

-- Child categories (new only; V2 already created phones/laptops/t-shirts/kitchen)
INSERT INTO categories (id, name, slug, description, parent_id, sort_order, active)
SELECT gen_random_uuid(), v.name, v.slug, v.description,
       (SELECT id FROM categories WHERE slug = v.parent_slug),
       v.sort_order, TRUE
FROM (VALUES
    ('Audio',      'audio',           'Audio gear',        'electronics',   3),
    ('Accessories','tech-accessories','Tech accessories',  'electronics',   4),
    ('Men',        'men',             'Menswear',          'apparel',       1),
    ('Women',      'women',           'Womenswear',        'apparel',       2),
    ('Shoes',      'shoes',           'Shoes',             'apparel',       3),
    ('Decor',      'decor',           'Home decor',        'home',          2),
    ('Bedding',    'bedding',         'Bedding',           'home',          3),
    ('Fitness',    'fitness',         'Fitness gear',      'sports-outdoors',1),
    ('Camping',    'camping',         'Camping gear',      'sports-outdoors',2),
    ('Fiction',    'fiction',         'Fiction',           'books',         1),
    ('Technical',  'technical',       'Technical books',   'books',         2),
    ('Skincare',   'skincare',        'Skincare',          'beauty',        1),
    ('Haircare',   'haircare',        'Haircare',          'beauty',        2)
) AS v(name, slug, description, parent_slug, sort_order)
ON CONFLICT (slug) DO NOTHING;

-- Bulk products — generated with a single VALUES list, IDs auto-generated,
-- category_id resolved by slug.  (Use the abbreviated example here; the full
-- 108-row list from your file goes in this same block, with all p… IDs removed.)
INSERT INTO products (
    id, sku, name, slug, description, short_description, category_id, brand,
    base_price, compare_at_price, currency, status, stock_quantity, track_inventory,
    weight_grams, image_url, attributes, tags
)
SELECT gen_random_uuid(), v.sku, v.name, v.slug, v.description, v.short_description,
       c.id, v.brand, v.base_price, v.compare_at_price, 'USD', v.status,
       v.stock_quantity, TRUE, v.weight_grams, NULL,
       v.attributes::jsonb, v.tags
FROM (VALUES
    -- sku, name, slug, description, short_description, category_slug, brand,
    -- base_price, compare_at_price, status, stock_quantity, weight_grams, attributes, tags
    ('PHONE-001','Smartphone Model 1','phone-smartphone-model-1',
     'Smartphone Model 1 - demo product for load testing.','Smartphone Model #1',
     'phones','NovaTech',499.0,NULL,'ACTIVE',13,103,
     '{"model":"1","series":"PHONE"}', ARRAY['electronics','phone']),
    ('PHONE-002','Smartphone Model 2','phone-smartphone-model-2',
     'Smartphone Model 2 - demo product for load testing.','Smartphone Model #2',
     'phones','NovaTech',579.0,665.85,'ACTIVE',26,106,
     '{"model":"2","series":"PHONE"}', ARRAY['electronics','phone']),
    ('PHONE-003','Smartphone Model 3','phone-smartphone-model-3',
     'Smartphone Model 3 - demo product for load testing.','Smartphone Model #3',
     'phones','NovaTech',659.0,NULL,'ACTIVE',39,109,
     '{"model":"3","series":"PHONE"}', ARRAY['electronics','phone']),
    ('PHONE-004','Smartphone Model 4','phone-smartphone-model-4',
     'Smartphone Model 4 - demo product for load testing.','Smartphone Model #4',
     'phones','NovaTech',739.0,849.85,'ACTIVE',52,112,
     '{"model":"4","series":"PHONE"}', ARRAY['electronics','phone']),
    ('PHONE-005','Smartphone Model 5','phone-smartphone-model-5',
     'Smartphone Model 5 - demo product for load testing.','Smartphone Model #5',
     'phones','NovaTech',819.0,NULL,'DRAFT',65,115,
     '{"model":"5","series":"PHONE"}', ARRAY['electronics','phone']),
    ('PHONE-006','Smartphone Model 6','phone-smartphone-model-6',
     'Smartphone Model 6 - demo product for load testing.','Smartphone Model #6',
     'phones','NovaTech',899.0,1033.85,'ARCHIVED',0,118,
     '{"model":"6","series":"PHONE"}', ARRAY['electronics','phone']),
    -- … continue with LAPTOP-001..006, AUDIO-001..006, ACC-001..006, MEN-001..006,
    --   WMN-001..006, SHOE-001..006, KIT-001..006, DEC-001..006, BED-001..006,
    --   FIT-001..006, CAMP-001..006, FIC-001..006, TECH-001..006, SKIN-001..006,
    --   HAIR-001..006, TOY-001..006, AUTO-001..006
    -- (full list trimmed here for brevity — same shape as above, category_slug
    --  pulled from: laptops, audio, tech-accessories, men, women, shoes,
    --  kitchen, decor, bedding, fitness, camping, fiction, technical,
    --  skincare, haircare, toys-games, automotive)
) AS v(sku, name, slug, description, short_description, category_slug, brand,
       base_price, compare_at_price, status, stock_quantity, weight_grams, attributes, tags)
JOIN categories c ON c.slug = v.category_slug
ON CONFLICT (sku) DO NOTHING;

-- Variants on MEN-001 (product resolved by slug)
INSERT INTO product_variants (id, product_id, sku, name, option_values, price, stock_quantity, active)
SELECT gen_random_uuid(), p.id, v.sku, v.name, v.option_values::jsonb, v.price, v.stock_quantity, TRUE
FROM (VALUES
    ('men-mens-casual-shirt-1','MEN-001-S','Size S','{"size":"S"}',25.00,30),
    ('men-mens-casual-shirt-1','MEN-001-M','Size M','{"size":"M"}',25.00,50),
    ('men-mens-casual-shirt-1','MEN-001-L','Size L','{"size":"L"}',25.00,40),
    ('men-mens-casual-shirt-1','MEN-001-XL','Size XL','{"size":"XL"}',25.00,20)
) AS v(product_slug, sku, name, option_values, price, stock_quantity)
JOIN products p ON p.slug = v.product_slug
ON CONFLICT (sku) DO NOTHING;

-- Reviews (user_id must exist)
INSERT INTO reviews (id, product_id, user_id, rating, title, body, verified_purchase, status)
SELECT gen_random_uuid(), p.id, v.user_id, v.rating, v.title, v.body, v.verified, v.status
FROM (VALUES
    ('phone-smartphone-model-1','a2000000-0000-4000-8000-000000000001',2,
     'Review 1','Sample review body for product 1.',FALSE,'APPROVED'),
    ('phone-smartphone-model-2','a2000000-0000-4000-8000-000000000002',3,
     'Review 2','Sample review body for product 2.',TRUE,'APPROVED'),
    ('phone-smartphone-model-3','a2000000-0000-4000-8000-000000000003',4,
     'Review 3','Sample review body for product 3.',FALSE,'PENDING'),
    ('phone-smartphone-model-4','a2000000-0000-4000-8000-000000000004',5,
     'Review 4','Sample review body for product 4.',TRUE,'APPROVED'),
    ('phone-smartphone-model-5','a2000000-0000-4000-8000-000000000005',1,
     'Review 5','Sample review body for product 5.',FALSE,'APPROVED'),
    ('phone-smartphone-model-6','a2000000-0000-4000-8000-000000000006',2,
     'Review 6','Sample review body for product 6.',TRUE,'PENDING')
    -- … continue for products 7..20 as needed
) AS v(product_slug, user_id, rating, title, body, verified, status)
JOIN products p ON p.slug = v.product_slug
ON CONFLICT DO NOTHING;