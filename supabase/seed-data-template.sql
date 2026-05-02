-- ============================================
-- Stuti Creation Fitness - Sample Seed Data
-- ============================================
-- 
-- Instructions:
-- 1. Set up Cloudflare R2 (see CLOUDFLARE_R2_SETUP.md)
-- 2. Upload images to R2 and get the URLs
-- 3. Replace the placeholder URLs below with your R2 URLs
-- 4. Run this SQL in Supabase SQL Editor
--
-- ============================================

-- ============================================
-- 1. CATEGORIES
-- ============================================

INSERT INTO categories (name, slug, description, image_url, is_active, display_order, meta_title, meta_description) VALUES
('Dumbbells', 'dumbbells', 'Premium quality dumbbells for strength training. Available in various weights from 1kg to 50kg.', 'https://YOUR-R2-DOMAIN/categories/dumbbells.webp', true, 1, 'Buy Dumbbells Online - Stuti Creation Fitness', 'Shop premium dumbbells for home gym. Free delivery above ₹499. Best prices on fitness equipment.'),
('Yoga Mats', 'yoga-mats', 'Comfortable and durable yoga mats with non-slip surface. Perfect for yoga, pilates, and floor exercises.', 'https://YOUR-R2-DOMAIN/categories/yoga-mats.webp', true, 2, 'Buy Yoga Mats Online - Stuti Creation Fitness', 'Shop premium yoga mats with anti-slip surface. Free delivery above ₹499.'),
('Resistance Bands', 'resistance-bands', 'Versatile resistance bands for all fitness levels. Great for strength training, stretching, and rehabilitation.', 'https://YOUR-R2-DOMAIN/categories/resistance-bands.webp', true, 3, 'Buy Resistance Bands Online - Stuti Creation Fitness', 'Shop resistance bands for home workouts. Multiple resistance levels available.'),
('Kettlebells', 'kettlebells', 'Cast iron kettlebells for functional training. Build strength, power, and endurance.', 'https://YOUR-R2-DOMAIN/categories/kettlebells.webp', true, 4, 'Buy Kettlebells Online - Stuti Creation Fitness', 'Shop premium kettlebells for functional training. Free delivery above ₹499.'),
('Gym Accessories', 'gym-accessories', 'Essential gym accessories including gloves, straps, belts, and more.', 'https://YOUR-R2-DOMAIN/categories/accessories.webp', true, 5, 'Buy Gym Accessories Online - Stuti Creation Fitness', 'Shop gym accessories for better workouts. Gloves, straps, belts and more.');

-- ============================================
-- 2. PRODUCTS - Dumbbells
-- ============================================

INSERT INTO products (
  sku, name, slug, category_id, brand, 
  short_description, description, 
  mrp, sell_price, cost_price, 
  stock_quantity, low_stock_threshold,
  weight, hsn_code, gst_percentage,
  is_active, is_featured, is_best_seller, is_new_arrival
) VALUES
('DB-5KG-001', '5kg Dumbbell Set (Pair)', '5kg-dumbbell-set', 1, 'FitPro',
 'Premium rubber-coated 5kg dumbbell set perfect for home workouts',
 '<p>High-quality rubber-coated dumbbells with ergonomic grip. Perfect for beginners and intermediate users.</p><ul><li>Rubber coating prevents floor damage</li><li>Ergonomic grip for comfortable workouts</li><li>Sold as a pair (2 x 5kg)</li><li>Durable cast iron construction</li></ul>',
 1999, 1499, 800,
 50, 10,
 10.0, '95069990', 18,
 true, true, true, false),

('DB-10KG-001', '10kg Dumbbell Set (Pair)', '10kg-dumbbell-set', 1, 'FitPro',
 'Heavy-duty 10kg dumbbell set for serious strength training',
 '<p>Professional-grade rubber-coated dumbbells for intermediate to advanced users.</p><ul><li>Heavy-duty rubber coating</li><li>Anti-slip textured grip</li><li>Sold as a pair (2 x 10kg)</li><li>Commercial gym quality</li></ul>',
 3499, 2799, 1500,
 30, 10,
 20.0, '95069990', 18,
 true, true, true, false),

('DB-ADJ-001', 'Adjustable Dumbbell Set 2.5kg-24kg', 'adjustable-dumbbell-set', 1, 'PowerFit',
 'Space-saving adjustable dumbbell set with multiple weight options',
 '<p>Revolutionary adjustable dumbbell system that replaces 15 pairs of dumbbells.</p><ul><li>Adjustable from 2.5kg to 24kg per dumbbell</li><li>Quick-change weight selection dial</li><li>Includes storage tray</li><li>Space-saving design</li><li>Perfect for home gyms</li></ul>',
 24999, 19999, 12000,
 15, 5,
 48.0, '95069990', 18,
 true, true, false, true);

-- ============================================
-- 3. PRODUCTS - Yoga Mats
-- ============================================

INSERT INTO products (
  sku, name, slug, category_id, brand,
  short_description, description,
  mrp, sell_price, cost_price,
  stock_quantity, low_stock_threshold,
  weight, hsn_code, gst_percentage,
  is_active, is_featured, is_best_seller, is_new_arrival
) VALUES
('YM-6MM-001', 'Premium Yoga Mat 6mm', 'premium-yoga-mat-6mm', 2, 'YogaLife',
 'Extra thick 6mm yoga mat with non-slip surface',
 '<p>Premium quality yoga mat with superior cushioning and grip.</p><ul><li>6mm thickness for extra comfort</li><li>Non-slip textured surface</li><li>Eco-friendly TPE material</li><li>Includes carrying strap</li><li>Size: 183cm x 61cm</li></ul>',
 1499, 999, 400,
 100, 20,
 1.2, '95069990', 18,
 true, true, true, false),

('YM-10MM-001', 'Extra Thick Yoga Mat 10mm', 'extra-thick-yoga-mat-10mm', 2, 'YogaLife',
 'Ultra-thick 10mm yoga mat for maximum comfort',
 '<p>Extra thick yoga mat perfect for sensitive joints and floor exercises.</p><ul><li>10mm ultra-thick cushioning</li><li>Superior shock absorption</li><li>Non-slip on both sides</li><li>Includes carrying bag</li><li>Size: 183cm x 61cm</li></ul>',
 2499, 1799, 800,
 50, 15,
 1.8, '95069990', 18,
 true, false, false, true);

-- ============================================
-- 4. PRODUCTS - Resistance Bands
-- ============================================

INSERT INTO products (
  sku, name, slug, category_id, brand,
  short_description, description,
  mrp, sell_price, cost_price,
  stock_quantity, low_stock_threshold,
  weight, hsn_code, gst_percentage,
  is_active, is_featured, is_best_seller, is_new_arrival
) VALUES
('RB-SET-001', 'Resistance Band Set (5 Bands)', 'resistance-band-set-5-bands', 3, 'FlexFit',
 'Complete resistance band set with 5 different resistance levels',
 '<p>Versatile resistance band set for full-body workouts.</p><ul><li>5 resistance levels (X-Light to X-Heavy)</li><li>Includes door anchor and handles</li><li>Portable and travel-friendly</li><li>Includes workout guide</li><li>Latex-free material</li></ul>',
 1999, 1299, 500,
 80, 20,
 0.8, '95069990', 18,
 true, true, true, false),

('RB-LOOP-001', 'Resistance Loop Bands (Set of 5)', 'resistance-loop-bands-set', 3, 'FlexFit',
 'Mini resistance loop bands for lower body workouts',
 '<p>Compact loop bands perfect for glute and leg exercises.</p><ul><li>5 resistance levels</li><li>Ideal for squats, lunges, and hip thrusts</li><li>Non-slip design</li><li>Includes carrying bag</li><li>Latex-free material</li></ul>',
 899, 599, 200,
 120, 30,
 0.3, '95069990', 18,
 true, false, true, false);

-- ============================================
-- 5. PRODUCT IMAGES
-- ============================================
-- Replace URLs with your actual R2 image URLs

-- 5kg Dumbbell Set Images
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(1, 'https://YOUR-R2-DOMAIN/products/dumbbells/5kg-dumbbell-1.webp', '5kg Dumbbell Set - Front View', true, 1),
(1, 'https://YOUR-R2-DOMAIN/products/dumbbells/5kg-dumbbell-2.webp', '5kg Dumbbell Set - Side View', false, 2),
(1, 'https://YOUR-R2-DOMAIN/products/dumbbells/5kg-dumbbell-3.webp', '5kg Dumbbell Set - In Use', false, 3);

-- 10kg Dumbbell Set Images
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(2, 'https://YOUR-R2-DOMAIN/products/dumbbells/10kg-dumbbell-1.webp', '10kg Dumbbell Set - Front View', true, 1),
(2, 'https://YOUR-R2-DOMAIN/products/dumbbells/10kg-dumbbell-2.webp', '10kg Dumbbell Set - Side View', false, 2);

-- Adjustable Dumbbell Set Images
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(3, 'https://YOUR-R2-DOMAIN/products/dumbbells/adjustable-dumbbell-1.webp', 'Adjustable Dumbbell Set', true, 1),
(3, 'https://YOUR-R2-DOMAIN/products/dumbbells/adjustable-dumbbell-2.webp', 'Adjustable Dumbbell - Weight Selection', false, 2),
(3, 'https://YOUR-R2-DOMAIN/products/dumbbells/adjustable-dumbbell-3.webp', 'Adjustable Dumbbell - Storage Tray', false, 3);

-- Yoga Mat Images
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(4, 'https://YOUR-R2-DOMAIN/products/yoga-mats/yoga-mat-6mm-1.webp', 'Premium Yoga Mat 6mm', true, 1),
(4, 'https://YOUR-R2-DOMAIN/products/yoga-mats/yoga-mat-6mm-2.webp', 'Yoga Mat - Rolled with Strap', false, 2);

INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(5, 'https://YOUR-R2-DOMAIN/products/yoga-mats/yoga-mat-10mm-1.webp', 'Extra Thick Yoga Mat 10mm', true, 1),
(5, 'https://YOUR-R2-DOMAIN/products/yoga-mats/yoga-mat-10mm-2.webp', 'Yoga Mat - In Use', false, 2);

-- Resistance Band Images
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(6, 'https://YOUR-R2-DOMAIN/products/resistance-bands/band-set-1.webp', 'Resistance Band Set', true, 1),
(6, 'https://YOUR-R2-DOMAIN/products/resistance-bands/band-set-2.webp', 'Resistance Bands - All 5 Levels', false, 2);

INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(7, 'https://YOUR-R2-DOMAIN/products/resistance-bands/loop-bands-1.webp', 'Resistance Loop Bands', true, 1),
(7, 'https://YOUR-R2-DOMAIN/products/resistance-bands/loop-bands-2.webp', 'Loop Bands - In Use', false, 2);

-- ============================================
-- 6. PRODUCT SPECIFICATIONS
-- ============================================

-- 5kg Dumbbell Specifications
INSERT INTO product_specifications (product_id, spec_key, spec_value, display_order) VALUES
(1, 'Weight per Dumbbell', '5kg', 1),
(1, 'Material', 'Cast Iron with Rubber Coating', 2),
(1, 'Grip Type', 'Ergonomic Textured', 3),
(1, 'Sold As', 'Pair (2 pieces)', 4),
(1, 'Color', 'Black', 5),
(1, 'Warranty', '6 Months', 6);

-- Premium Yoga Mat Specifications
INSERT INTO product_specifications (product_id, spec_key, spec_value, display_order) VALUES
(4, 'Thickness', '6mm', 1),
(4, 'Material', 'TPE (Eco-Friendly)', 2),
(4, 'Dimensions', '183cm x 61cm', 3),
(4, 'Weight', '1.2kg', 4),
(4, 'Surface', 'Non-Slip Textured', 5),
(4, 'Includes', 'Carrying Strap', 6);

-- Resistance Band Set Specifications
INSERT INTO product_specifications (product_id, spec_key, spec_value, display_order) VALUES
(6, 'Number of Bands', '5', 1),
(6, 'Resistance Levels', 'X-Light, Light, Medium, Heavy, X-Heavy', 2),
(6, 'Material', 'Latex-Free TPE', 3),
(6, 'Includes', 'Door Anchor, Handles, Ankle Straps, Workout Guide', 4),
(6, 'Portable', 'Yes - Includes Carrying Bag', 5);

-- ============================================
-- 7. BANNERS (Homepage Carousel)
-- ============================================

INSERT INTO banners (title, subtitle, image_url, mobile_image_url, link_url, cta_text, is_active, display_order, active_from, active_to) VALUES
('Summer Fitness Sale', 'Up to 50% off on all equipment', 'https://YOUR-R2-DOMAIN/banners/summer-sale-desktop.webp', 'https://YOUR-R2-DOMAIN/banners/summer-sale-mobile.webp', '/category/dumbbells', 'Shop Now', true, 1, NOW(), NOW() + INTERVAL '30 days'),
('New Arrivals', 'Check out our latest fitness products', 'https://YOUR-R2-DOMAIN/banners/new-arrivals-desktop.webp', 'https://YOUR-R2-DOMAIN/banners/new-arrivals-mobile.webp', '/products?filter=new-arrivals', 'Explore', true, 2, NOW(), NOW() + INTERVAL '30 days'),
('Free Delivery', 'Free shipping on orders above ₹499', 'https://YOUR-R2-DOMAIN/banners/free-delivery-desktop.webp', 'https://YOUR-R2-DOMAIN/banners/free-delivery-mobile.webp', '/products', 'Start Shopping', true, 3, NOW(), NOW() + INTERVAL '60 days');

-- ============================================
-- 8. COUPONS (Sample)
-- ============================================

INSERT INTO coupons (code, discount_type, discount_value, min_order_value, max_discount_cap, usage_limit, per_user_limit, expires_at, is_active) VALUES
('WELCOME10', 'percentage', 10, 999, 500, 100, 1, NOW() + INTERVAL '90 days', true),
('FLAT200', 'flat', 200, 1999, NULL, 50, 1, NOW() + INTERVAL '30 days', true),
('SUMMER50', 'percentage', 50, 2999, 1000, 200, 2, NOW() + INTERVAL '30 days', true);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify data was inserted correctly

-- Check categories
SELECT id, name, slug, is_active FROM categories ORDER BY display_order;

-- Check products
SELECT id, sku, name, slug, sell_price, stock_quantity, is_active FROM products ORDER BY id;

-- Check product images
SELECT pi.id, p.name, pi.image_url, pi.is_primary 
FROM product_images pi 
JOIN products p ON pi.product_id = p.id 
ORDER BY p.id, pi.display_order;

-- Check banners
SELECT id, title, is_active, display_order FROM banners ORDER BY display_order;

-- Check coupons
SELECT code, discount_type, discount_value, is_active FROM coupons;

-- ============================================
-- NOTES
-- ============================================
-- 
-- 1. Replace ALL "YOUR-R2-DOMAIN" with your actual R2 public domain
-- 2. Upload images to R2 first, then update URLs here
-- 3. Adjust prices, descriptions, and specifications as needed
-- 4. Add more products following the same pattern
-- 5. Test the website after running this SQL
--
-- ============================================
