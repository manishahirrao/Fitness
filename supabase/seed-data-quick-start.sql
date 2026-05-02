-- ============================================
-- QUICK START SEED DATA
-- Stuti Creation Fitness E-commerce Platform
-- ============================================
--
-- This script provides immediate sample data using
-- free Unsplash images (no R2 setup required)
--
-- Run this in Supabase SQL Editor to get started!
--
-- ============================================

-- ============================================
-- 1. CATEGORIES (5 categories)
-- ============================================

INSERT INTO categories (name, slug, description, image_url, is_active, display_order, meta_title, meta_description) VALUES
('Dumbbells', 'dumbbells', 'Premium quality dumbbells for strength training. Available in various weights from 1kg to 50kg.', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', true, 1, 'Buy Dumbbells Online - Stuti Creation Fitness', 'Shop premium dumbbells for home gym. Free delivery above ₹499. Best prices on fitness equipment.'),
('Yoga Mats', 'yoga-mats', 'Comfortable and durable yoga mats with non-slip surface. Perfect for yoga, pilates, and floor exercises.', 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80', true, 2, 'Buy Yoga Mats Online - Stuti Creation Fitness', 'Shop premium yoga mats with anti-slip surface. Free delivery above ₹499.'),
('Resistance Bands', 'resistance-bands', 'Versatile resistance bands for all fitness levels. Great for strength training, stretching, and rehabilitation.', 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800&q=80', true, 3, 'Buy Resistance Bands Online - Stuti Creation Fitness', 'Shop resistance bands for home workouts. Multiple resistance levels available.'),
('Kettlebells', 'kettlebells', 'Cast iron kettlebells for functional training. Build strength, power, and endurance.', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', true, 4, 'Buy Kettlebells Online - Stuti Creation Fitness', 'Shop premium kettlebells for functional training. Free delivery above ₹499.'),
('Gym Accessories', 'gym-accessories', 'Essential gym accessories including gloves, straps, belts, and more.', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', true, 5, 'Buy Gym Accessories Online - Stuti Creation Fitness', 'Shop gym accessories for better workouts. Gloves, straps, belts and more.');

-- ============================================
-- 2. PRODUCTS - Dumbbells (5 products)
-- ============================================

INSERT INTO products (
  sku, name, slug, category_id, brand, 
  short_description, description, 
  mrp, sell_price, cost_price, 
  stock_quantity, low_stock_threshold,
  weight, hsn_code, gst_percentage,
  is_active, is_featured, is_best_seller, is_new_arrival
) VALUES
('DB-2KG-001', '2kg Dumbbell Set (Pair)', '2kg-dumbbell-set', 1, 'FitPro',
 'Perfect starter dumbbell set for beginners and light exercises',
 '<p>High-quality rubber-coated dumbbells ideal for beginners, rehabilitation, and light toning exercises.</p><ul><li>Rubber coating prevents floor damage</li><li>Ergonomic grip for comfortable workouts</li><li>Sold as a pair (2 x 2kg)</li><li>Perfect for home workouts</li></ul>',
 999, 699, 350,
 100, 20,
 4.0, '95069990', 18,
 true, false, false, true),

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

('DB-15KG-001', '15kg Dumbbell Set (Pair)', '15kg-dumbbell-set', 1, 'PowerFit',
 'Professional 15kg dumbbell set for advanced strength training',
 '<p>Heavy-duty professional dumbbells for serious athletes and bodybuilders.</p><ul><li>Extra-thick rubber coating</li><li>Contoured grip for maximum comfort</li><li>Sold as a pair (2 x 15kg)</li><li>Professional gym quality</li></ul>',
 5499, 4299, 2200,
 20, 5,
 30.0, '95069990', 18,
 true, false, true, false),

('DB-ADJ-001', 'Adjustable Dumbbell Set 2.5kg-24kg', 'adjustable-dumbbell-set', 1, 'PowerFit',
 'Space-saving adjustable dumbbell set with multiple weight options',
 '<p>Revolutionary adjustable dumbbell system that replaces 15 pairs of dumbbells.</p><ul><li>Adjustable from 2.5kg to 24kg per dumbbell</li><li>Quick-change weight selection dial</li><li>Includes storage tray</li><li>Space-saving design</li><li>Perfect for home gyms</li></ul>',
 24999, 19999, 12000,
 15, 5,
 48.0, '95069990', 18,
 true, true, false, true);

-- ============================================
-- 3. PRODUCTS - Yoga Mats (4 products)
-- ============================================

INSERT INTO products (
  sku, name, slug, category_id, brand,
  short_description, description,
  mrp, sell_price, cost_price,
  stock_quantity, low_stock_threshold,
  weight, hsn_code, gst_percentage,
  is_active, is_featured, is_best_seller, is_new_arrival
) VALUES
('YM-4MM-001', 'Basic Yoga Mat 4mm', 'basic-yoga-mat-4mm', 2, 'YogaLife',
 'Affordable yoga mat perfect for beginners',
 '<p>Entry-level yoga mat with good grip and cushioning.</p><ul><li>4mm thickness</li><li>Non-slip textured surface</li><li>PVC material</li><li>Includes carrying strap</li><li>Size: 173cm x 61cm</li></ul>',
 799, 499, 200,
 150, 30,
 0.8, '95069990', 18,
 true, false, false, true),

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
 true, false, false, true),

('YM-CORK-001', 'Cork Yoga Mat Premium', 'cork-yoga-mat-premium', 2, 'EcoYoga',
 'Eco-friendly cork yoga mat with natural grip',
 '<p>Premium eco-friendly yoga mat made from natural cork and rubber.</p><ul><li>Natural cork surface</li><li>Antimicrobial properties</li><li>Biodegradable materials</li><li>Excellent grip when wet</li><li>Size: 183cm x 61cm</li></ul>',
 3499, 2499, 1200,
 30, 10,
 1.5, '95069990', 18,
 true, true, false, true);

-- ============================================
-- 4. PRODUCTS - Resistance Bands (3 products)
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
 true, false, true, false),

('RB-HEAVY-001', 'Heavy Duty Resistance Band', 'heavy-duty-resistance-band', 3, 'PowerFit',
 'Extra heavy resistance band for advanced strength training',
 '<p>Professional-grade heavy resistance band for serious athletes.</p><ul><li>Extra heavy resistance (50-80 lbs)</li><li>Durable latex construction</li><li>Perfect for pull-ups and assisted exercises</li><li>41-inch loop band</li><li>Commercial gym quality</li></ul>',
 1499, 999, 400,
 40, 10,
 0.5, '95069990', 18,
 true, false, false, true);

-- ============================================
-- 5. PRODUCT IMAGES
-- ============================================

-- Dumbbell Images
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(1, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', '2kg Dumbbell Set', true, 1),
(2, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', '5kg Dumbbell Set - Front View', true, 1),
(2, 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&q=80', '5kg Dumbbell Set - Side View', false, 2),
(3, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', '10kg Dumbbell Set', true, 1),
(4, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', '15kg Dumbbell Set', true, 1),
(5, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', 'Adjustable Dumbbell Set', true, 1),
(5, 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&q=80', 'Adjustable Dumbbell - Weight Selection', false, 2);

-- Yoga Mat Images
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(6, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80', 'Basic Yoga Mat 4mm', true, 1),
(7, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80', 'Premium Yoga Mat 6mm', true, 1),
(7, 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=800&q=80', 'Yoga Mat - Rolled with Strap', false, 2),
(8, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80', 'Extra Thick Yoga Mat 10mm', true, 1),
(9, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80', 'Cork Yoga Mat Premium', true, 1);

-- Resistance Band Images
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(10, 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800&q=80', 'Resistance Band Set', true, 1),
(11, 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800&q=80', 'Resistance Loop Bands', true, 1),
(12, 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800&q=80', 'Heavy Duty Resistance Band', true, 1);

-- ============================================
-- 6. PRODUCT SPECIFICATIONS
-- ============================================

-- 5kg Dumbbell Specifications
INSERT INTO product_specifications (product_id, spec_key, spec_value, display_order) VALUES
(2, 'Weight per Dumbbell', '5kg', 1),
(2, 'Material', 'Cast Iron with Rubber Coating', 2),
(2, 'Grip Type', 'Ergonomic Textured', 3),
(2, 'Sold As', 'Pair (2 pieces)', 4),
(2, 'Color', 'Black', 5),
(2, 'Warranty', '6 Months', 6);

-- Premium Yoga Mat Specifications
INSERT INTO product_specifications (product_id, spec_key, spec_value, display_order) VALUES
(7, 'Thickness', '6mm', 1),
(7, 'Material', 'TPE (Eco-Friendly)', 2),
(7, 'Dimensions', '183cm x 61cm', 3),
(7, 'Weight', '1.2kg', 4),
(7, 'Surface', 'Non-Slip Textured', 5),
(7, 'Includes', 'Carrying Strap', 6);

-- Resistance Band Set Specifications
INSERT INTO product_specifications (product_id, spec_key, spec_value, display_order) VALUES
(10, 'Number of Bands', '5', 1),
(10, 'Resistance Levels', 'X-Light, Light, Medium, Heavy, X-Heavy', 2),
(10, 'Material', 'Latex-Free TPE', 3),
(10, 'Includes', 'Door Anchor, Handles, Ankle Straps, Workout Guide', 4),
(10, 'Portable', 'Yes - Includes Carrying Bag', 5);

-- ============================================
-- 7. BANNERS (Homepage Carousel)
-- ============================================

INSERT INTO banners (title, subtitle, image_url, mobile_image_url, link_url, cta_text, is_active, display_order, active_from, active_to) VALUES
('Welcome to Stuti Creation Fitness', 'Premium fitness equipment for your home gym', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80', '/products', 'Shop Now', true, 1, NOW(), NOW() + INTERVAL '90 days'),
('Summer Fitness Sale', 'Up to 40% off on selected items', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', '/category/dumbbells', 'Shop Dumbbells', true, 2, NOW(), NOW() + INTERVAL '30 days'),
('Free Delivery', 'Free shipping on orders above ₹499', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&q=80', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80', '/products', 'Start Shopping', true, 3, NOW(), NOW() + INTERVAL '60 days');

-- ============================================
-- 8. COUPONS (Sample)
-- ============================================

INSERT INTO coupons (code, discount_type, discount_value, min_order_value, max_discount_cap, usage_limit, per_user_limit, expires_at, is_active) VALUES
('WELCOME10', 'percentage', 10, 999, 500, 100, 1, NOW() + INTERVAL '90 days', true),
('FLAT200', 'flat', 200, 1999, NULL, 50, 1, NOW() + INTERVAL '30 days', true),
('SUMMER50', 'percentage', 50, 2999, 1000, 200, 2, NOW() + INTERVAL '30 days', true),
('FIRSTORDER', 'percentage', 15, 499, 300, 500, 1, NOW() + INTERVAL '180 days', true);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check categories
SELECT id, name, slug, is_active FROM categories ORDER BY display_order;

-- Check products
SELECT id, sku, name, slug, sell_price, stock_quantity, is_active, is_featured, is_best_seller FROM products ORDER BY id;

-- Check product images
SELECT pi.id, p.name, pi.image_url, pi.is_primary 
FROM product_images pi 
JOIN products p ON pi.product_id = p.id 
ORDER BY p.id, pi.display_order;

-- Check banners
SELECT id, title, is_active, display_order FROM banners ORDER BY display_order;

-- Check coupons
SELECT code, discount_type, discount_value, is_active FROM coupons;

-- Count summary
SELECT 
  (SELECT COUNT(*) FROM categories WHERE is_active = true) as active_categories,
  (SELECT COUNT(*) FROM products WHERE is_active = true) as active_products,
  (SELECT COUNT(*) FROM product_images) as product_images,
  (SELECT COUNT(*) FROM banners WHERE is_active = true) as active_banners,
  (SELECT COUNT(*) FROM coupons WHERE is_active = true) as active_coupons;

-- ============================================
-- SUCCESS MESSAGE
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Sample data inserted successfully!';
  RAISE NOTICE '📊 Summary:';
  RAISE NOTICE '   - 5 categories';
  RAISE NOTICE '   - 12 products (5 dumbbells, 4 yoga mats, 3 resistance bands)';
  RAISE NOTICE '   - 12 product images';
  RAISE NOTICE '   - 3 homepage banners';
  RAISE NOTICE '   - 4 coupons';
  RAISE NOTICE '';
  RAISE NOTICE '🚀 Next steps:';
  RAISE NOTICE '   1. Visit your website: http://localhost:3000';
  RAISE NOTICE '   2. You should see categories and products!';
  RAISE NOTICE '   3. Try adding products to cart';
  RAISE NOTICE '   4. Test the checkout flow';
  RAISE NOTICE '';
  RAISE NOTICE '💡 Note: Using free Unsplash images for now';
  RAISE NOTICE '   Later: Set up Cloudflare R2 and upload real product images';
END $$;
