-- V2__demo_catalog_seed.sql
-- Demo catalog: readable sample data for local dev

-- Root categories (children of all-products)
INSERT INTO categories (id, name, slug, description, parent_id, sort_order, active)
SELECT gen_random_uuid(), v.name, v.slug, v.description,
       (SELECT id FROM categories WHERE slug = 'all-products'),
       v.sort_order, TRUE
FROM (VALUES
    ('Electronics', 'electronics', 'Gadgets and devices',     10),
    ('Apparel',     'apparel',     'Clothing and accessories',20),
    ('Home',        'home',        'Home and living',         30)
) AS v(name, slug, description, sort_order)
ON CONFLICT (slug) DO NOTHING;

-- Child categories
INSERT INTO categories (id, name, slug, description, parent_id, sort_order, active)
SELECT gen_random_uuid(), v.name, v.slug, v.description,
       (SELECT id FROM categories WHERE slug = v.parent_slug),
       v.sort_order, TRUE
FROM (VALUES
    ('Phones',   'phones',   'Smartphones', 'electronics', 1),
    ('Laptops',  'laptops',  'Notebooks',   'electronics', 2),
    ('T-Shirts', 't-shirts', 'Casual tees', 'apparel',     1),
    ('Kitchen',  'kitchen',  'Kitchenware', 'home',        1)
) AS v(name, slug, description, parent_slug, sort_order)
ON CONFLICT (slug) DO NOTHING;

-- Products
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
    ('PHONE-X1','Nova Phone X1','nova-phone-x1',
     'Flagship smartphone with OLED display and dual camera.','Flagship smartphone',
     'phones','Nova',699.00,799.00,'ACTIVE',50,180,
     '{"color":"black","storage":"128GB"}', ARRAY['electronics','phone','featured']),
    ('LAPTOP-AIR14','AirBook 14','airbook-14',
     'Lightweight 14-inch laptop for everyday work.','14-inch ultraportable',
     'laptops','AirBook',1099.00,1199.00,'ACTIVE',25,1200,
     '{"ram":"16GB","storage":"512GB SSD"}', ARRAY['electronics','laptop']),
    ('TEE-CLASSIC-BLK','Classic Cotton Tee','classic-cotton-tee',
     'Soft cotton t-shirt for everyday wear.','Everyday cotton tee',
     't-shirts','ShopForge Basics',29.99,39.99,'ACTIVE',200,200,
     '{"material":"100% cotton"}', ARRAY['apparel','tees']),
    ('MUG-CERAMIC','Ceramic Coffee Mug','ceramic-coffee-mug',
     '12oz ceramic mug. Dishwasher safe.','12oz ceramic mug',
     'home','HomeCo',14.50,NULL,'ACTIVE',150,350,
     '{"capacity":"12oz"}', ARRAY['home','kitchen']),
    ('TEE-DRAFT-01','Seasonal Hoodie (Draft)','seasonal-hoodie-draft',
     'Not published yet – draft product for testing filters.','Draft hoodie',
     'apparel','ShopForge Basics',59.00,NULL,'DRAFT',0,500,
     '{}', ARRAY['apparel'])
) AS v(sku, name, slug, description, short_description, category_slug, brand,
       base_price, compare_at_price, status, stock_quantity, weight_grams, attributes, tags)
JOIN categories c ON c.slug = v.category_slug
ON CONFLICT (sku) DO NOTHING;

-- Variants for the tee
INSERT INTO product_variants (id, product_id, sku, name, option_values, price, stock_quantity, active)
SELECT gen_random_uuid(), p.id, v.sku, v.name, v.option_values::jsonb, v.price, v.stock_quantity, TRUE
FROM (VALUES
    ('classic-cotton-tee','TEE-CLASSIC-BLK-S','Small / Black','{"size":"S","color":"Black"}',29.99,40),
    ('classic-cotton-tee','TEE-CLASSIC-BLK-M','Medium / Black','{"size":"M","color":"Black"}',29.99,80),
    ('classic-cotton-tee','TEE-CLASSIC-BLK-L','Large / Black','{"size":"L","color":"Black"}',29.99,80)
) AS v(product_slug, sku, name, option_values, price, stock_quantity)
JOIN products p ON p.slug = v.product_slug
ON CONFLICT (sku) DO NOTHING;

-- Approved review (user must already exist)
INSERT INTO reviews (id, product_id, user_id, rating, title, body, verified_purchase, status)
SELECT gen_random_uuid(), p.id,
       'a0000000-0000-4000-8000-000000000099',
       5, 'Great phone', 'Battery lasts all day. Camera is solid.', TRUE, 'APPROVED'
FROM products p WHERE p.slug = 'nova-phone-x1'
ON CONFLICT DO NOTHING;