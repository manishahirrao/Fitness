-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================================
-- PROFILES TABLE
-- ============================================================================
CREATE TABLE profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name       TEXT NOT NULL DEFAULT '',
  phone           TEXT UNIQUE,
  email           TEXT NOT NULL UNIQUE,
  avatar_url      TEXT,
  role            TEXT NOT NULL DEFAULT 'customer'
                  CHECK (role IN ('customer', 'manager', 'admin')),
  is_blocked      BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS Policies for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own profile (no recursion)
CREATE POLICY "Users read own profile" ON profiles 
  FOR SELECT USING (auth.uid() = id);

-- Allow users to update their own profile (excluding role)
CREATE POLICY "Users update own profile" ON profiles 
  FOR UPDATE 
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow admins to read all profiles (using auth.jwt() to avoid recursion)
CREATE POLICY "Admins read all profiles" ON profiles 
  FOR SELECT
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') IN ('admin', 'manager')
    OR auth.uid() = id
  );

-- Trigger to prevent non-admin users from changing their role
CREATE OR REPLACE FUNCTION prevent_role_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Allow admins to change any role
  IF EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role IN ('admin', 'manager')
  ) THEN
    RETURN NEW;
  END IF;
  
  -- For non-admins, prevent role changes
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    RAISE EXCEPTION 'You do not have permission to change user roles';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_prevent_role_change
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION prevent_role_change();

-- ============================================================================
-- CATEGORIES TABLE
-- ============================================================================
CREATE TABLE categories (
  id               BIGSERIAL PRIMARY KEY,
  name             TEXT NOT NULL UNIQUE,
  slug             TEXT NOT NULL UNIQUE,
  parent_id        BIGINT REFERENCES categories(id) ON DELETE SET NULL,
  image_url        TEXT,
  description      TEXT,
  display_order    INT NOT NULL DEFAULT 0,
  is_active        BOOLEAN NOT NULL DEFAULT true,
  meta_title       TEXT,
  meta_description TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS for categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active categories" ON categories 
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins full access categories" ON categories 
  FOR ALL
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') IN ('admin', 'manager')
  );

-- ============================================================================
-- PRODUCTS TABLE
-- ============================================================================
CREATE TABLE products (
  id                   BIGSERIAL PRIMARY KEY,
  sku                  TEXT NOT NULL UNIQUE,
  name                 TEXT NOT NULL,
  slug                 TEXT NOT NULL UNIQUE,
  category_id          BIGINT REFERENCES categories(id),
  brand                TEXT DEFAULT 'Stuti Creation Fitness',
  short_description    TEXT,
  description          TEXT,
  mrp                  NUMERIC(10,2) NOT NULL,
  sell_price           NUMERIC(10,2) NOT NULL,
  cost_price           NUMERIC(10,2),
  gst_percent          NUMERIC(5,2) NOT NULL DEFAULT 18.00,
  hsn_code             TEXT NOT NULL,
  stock_quantity       INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  low_stock_threshold  INT NOT NULL DEFAULT 10,
  weight_grams         INT,
  is_active            BOOLEAN NOT NULL DEFAULT true,
  is_featured          BOOLEAN NOT NULL DEFAULT false,
  is_best_seller       BOOLEAN NOT NULL DEFAULT false,
  is_new_arrival       BOOLEAN NOT NULL DEFAULT false,
  rating_avg           NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  rating_count         INT NOT NULL DEFAULT 0,
  tags                 TEXT[],
  meta_title           TEXT,
  meta_description     TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for products
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_products_fts ON products USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));
CREATE INDEX idx_products_trgm ON products USING gin(name gin_trgm_ops);

-- RLS for products
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active products" ON products 
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins full access products" ON products 
  FOR ALL
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') IN ('admin', 'manager')
  );

-- ============================================================================
-- PRODUCT IMAGES TABLE
-- ============================================================================
CREATE TABLE product_images (
  id            BIGSERIAL PRIMARY KEY,
  product_id    BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url     TEXT NOT NULL,
  alt_text      TEXT,
  display_order INT NOT NULL DEFAULT 0,
  is_primary    BOOLEAN NOT NULL DEFAULT false,
  cloudinary_id TEXT,
  blur_data_url TEXT
);

CREATE INDEX idx_product_images_product ON product_images(product_id);

-- ============================================================================
-- PRODUCT SPECIFICATIONS TABLE
-- ============================================================================
CREATE TABLE product_specifications (
  id            BIGSERIAL PRIMARY KEY,
  product_id    BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  spec_key      TEXT NOT NULL,
  spec_value    TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0
);

CREATE INDEX idx_product_specs_product ON product_specifications(product_id);

-- ============================================================================
-- PRODUCT VARIANTS TABLE
-- ============================================================================
CREATE TABLE product_variants (
  id             BIGSERIAL PRIMARY KEY,
  product_id     BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_type   TEXT NOT NULL,
  variant_value  TEXT NOT NULL,
  sku_suffix     TEXT,
  price_modifier NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  image_url      TEXT
);

CREATE INDEX idx_product_variants_product ON product_variants(product_id);

-- ============================================================================
-- ADDRESSES TABLE
-- ============================================================================
CREATE TABLE addresses (
  id            BIGSERIAL PRIMARY KEY,
  user_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label         TEXT DEFAULT 'Home',
  full_name     TEXT NOT NULL,
  phone         TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city          TEXT NOT NULL,
  state         TEXT NOT NULL,
  pincode       TEXT NOT NULL,
  is_default    BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_addresses_user ON addresses(user_id);

ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own addresses" ON addresses 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================================
-- COUPONS TABLE
-- ============================================================================
CREATE TABLE coupons (
  id               BIGSERIAL PRIMARY KEY,
  code             TEXT NOT NULL UNIQUE,
  description      TEXT,
  discount_type    TEXT NOT NULL CHECK (discount_type IN ('percentage', 'flat')),
  discount_value   NUMERIC(10,2) NOT NULL,
  min_order_value  NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  max_discount_cap NUMERIC(10,2),
  usage_limit      INT,
  per_user_limit   INT NOT NULL DEFAULT 1,
  used_count       INT NOT NULL DEFAULT 0,
  is_active        BOOLEAN NOT NULL DEFAULT true,
  expires_at       TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- ORDERS TABLE
-- ============================================================================
CREATE TABLE orders (
  id                        BIGSERIAL PRIMARY KEY,
  order_number              TEXT NOT NULL UNIQUE,
  user_id                   UUID REFERENCES profiles(id),
  guest_email               TEXT,
  address_id                BIGINT REFERENCES addresses(id),
  address_snapshot          JSONB NOT NULL,
  status                    TEXT NOT NULL DEFAULT 'pending'
                            CHECK (status IN ('pending','confirmed','packed','shipped','delivered','cancelled','return_requested','returned','refunded')),
  payment_status            TEXT NOT NULL DEFAULT 'pending'
                            CHECK (payment_status IN ('pending','paid','failed','refunded')),
  payment_method            TEXT,
  payment_gateway           TEXT,
  payment_gateway_order_id  TEXT,
  payment_gateway_txn_id    TEXT,
  subtotal                  NUMERIC(10,2) NOT NULL,
  coupon_code               TEXT,
  coupon_id                 BIGINT REFERENCES coupons(id),
  discount_amount           NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  shipping_amount           NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  cod_fee                   NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  gst_amount                NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  total_amount              NUMERIC(10,2) NOT NULL,
  notes                     TEXT,
  tracking_number           TEXT,
  courier_name              TEXT,
  shipped_at                TIMESTAMPTZ,
  delivered_at              TIMESTAMPTZ,
  cancelled_at              TIMESTAMPTZ,
  cancellation_reason       TEXT,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_orders_number ON orders(order_number);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own orders" ON orders 
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users insert own orders" ON orders 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins full access orders" ON orders 
  FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role IN ('admin', 'manager')
  ));

-- ============================================================================
-- ORDER ITEMS TABLE
-- ============================================================================
CREATE TABLE order_items (
  id            BIGSERIAL PRIMARY KEY,
  order_id      BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id    BIGINT REFERENCES products(id),
  variant_id    BIGINT REFERENCES product_variants(id),
  product_name  TEXT NOT NULL,
  product_sku   TEXT NOT NULL,
  image_url     TEXT,
  quantity      INT NOT NULL CHECK (quantity > 0),
  unit_price    NUMERIC(10,2) NOT NULL,
  total_price   NUMERIC(10,2) NOT NULL,
  gst_percent   NUMERIC(5,2) NOT NULL DEFAULT 18.00
);

CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);

-- ============================================================================
-- REVIEWS TABLE
-- ============================================================================
CREATE TABLE reviews (
  id                   BIGSERIAL PRIMARY KEY,
  product_id           BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id              UUID NOT NULL REFERENCES profiles(id),
  order_id             BIGINT REFERENCES orders(id),
  rating               INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title                TEXT,
  body                 TEXT,
  is_verified_purchase BOOLEAN NOT NULL DEFAULT false,
  is_approved          BOOLEAN NOT NULL DEFAULT true,
  helpful_count        INT NOT NULL DEFAULT 0,
  image_urls           TEXT[],
  admin_reply          TEXT,
  admin_replied_at     TIMESTAMPTZ,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_reviews_product ON reviews(product_id);
CREATE UNIQUE INDEX idx_reviews_user_product ON reviews(user_id, product_id);

-- Trigger to update product rating
CREATE OR REPLACE FUNCTION update_product_rating()
RETURNS TRIGGER AS $$
DECLARE
  target_product_id BIGINT;
BEGIN
  -- Determine which product_id to update based on operation type
  IF TG_OP = 'DELETE' THEN
    target_product_id := OLD.product_id;
  ELSE
    target_product_id := NEW.product_id;
  END IF;

  -- Update product rating statistics
  UPDATE products
  SET rating_avg = (
    SELECT COALESCE(ROUND(AVG(rating)::numeric, 2), 0) 
    FROM reviews
    WHERE product_id = target_product_id AND is_approved = true
  ),
  rating_count = (
    SELECT COUNT(*) 
    FROM reviews
    WHERE product_id = target_product_id AND is_approved = true
  )
  WHERE id = target_product_id;
  
  -- Return appropriate value based on operation
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_product_rating
AFTER INSERT OR UPDATE OR DELETE ON reviews
FOR EACH ROW EXECUTE FUNCTION update_product_rating();

-- ============================================================================
-- WISHLISTS TABLE
-- ============================================================================
CREATE TABLE wishlists (
  id         BIGSERIAL PRIMARY KEY,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  added_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);

CREATE INDEX idx_wishlists_user ON wishlists(user_id);

ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own wishlist" ON wishlists 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================================
-- CART ITEMS TABLE
-- ============================================================================
CREATE TABLE cart_items (
  id         BIGSERIAL PRIMARY KEY,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id BIGINT REFERENCES product_variants(id),
  quantity   INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  added_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id, variant_id)
);

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own cart" ON cart_items 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================================
-- NOTIFICATIONS TABLE
-- ============================================================================
CREATE TABLE notifications (
  id         BIGSERIAL PRIMARY KEY,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,
  title      TEXT NOT NULL,
  body       TEXT NOT NULL,
  is_read    BOOLEAN NOT NULL DEFAULT false,
  link       TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own notifications" ON notifications 
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users update own notifications" ON notifications 
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- BANNERS TABLE
-- ============================================================================
CREATE TABLE banners (
  id              BIGSERIAL PRIMARY KEY,
  title           TEXT,
  image_url       TEXT NOT NULL,
  mobile_image_url TEXT,
  link            TEXT,
  display_order   INT NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  active_from     TIMESTAMPTZ,
  active_to       TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- STOCK NOTIFICATIONS TABLE
-- ============================================================================
CREATE TABLE stock_notifications (
  id         BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  email      TEXT NOT NULL,
  notified   BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (product_id, email)
);

-- ============================================================================
-- PAYMENT EVENTS TABLE
-- ============================================================================
CREATE TABLE payment_events (
  id            BIGSERIAL PRIMARY KEY,
  order_id      BIGINT REFERENCES orders(id),
  event_type    TEXT NOT NULL,
  gateway       TEXT NOT NULL,
  gateway_order_id TEXT,
  gateway_txn_id   TEXT,
  payload       JSONB NOT NULL,
  processed     BOOLEAN NOT NULL DEFAULT false,
  error         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (gateway_txn_id)
);

CREATE INDEX idx_payment_events_order ON payment_events(order_id);
CREATE INDEX idx_payment_events_txn ON payment_events(gateway_txn_id);

-- ============================================================================
-- SITE SETTINGS TABLE
-- ============================================================================
CREATE TABLE site_settings (
  key        TEXT PRIMARY KEY,
  value      JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insert default settings
INSERT INTO site_settings (key, value) VALUES
  ('store_info', '{"name": "Stuti Creation Fitness", "email": "info@stuticreationfitness.in", "phone": "+91-XXXXXXXXXX"}'::jsonb),
  ('shipping', '{"free_threshold": 499, "default_fee": 49, "cod_fee": 30, "cod_enabled": true}'::jsonb),
  ('payment', '{"razorpay_enabled": true, "cod_enabled": true}'::jsonb);

-- ============================================================================
-- RPC FUNCTIONS
-- ============================================================================

-- Generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
  year_part TEXT := TO_CHAR(now(), 'YYYY');
  seq_num   INT;
BEGIN
  SELECT COUNT(*) + 1 INTO seq_num
  FROM orders
  WHERE created_at >= DATE_TRUNC('year', now());

  RETURN 'SCF-' || year_part || '-' || LPAD(seq_num::TEXT, 5, '0');
END;
$$ LANGUAGE plpgsql;

-- Get today's revenue
CREATE OR REPLACE FUNCTION get_today_revenue()
RETURNS NUMERIC AS $$
BEGIN
  RETURN COALESCE(
    (SELECT SUM(total_amount) 
     FROM orders 
     WHERE DATE(created_at) = CURRENT_DATE 
     AND payment_status = 'paid'),
    0
  );
END;
$$ LANGUAGE plpgsql;

-- Get low stock count
CREATE OR REPLACE FUNCTION get_low_stock_count()
RETURNS INT AS $$
BEGIN
  RETURN (
    SELECT COUNT(*) 
    FROM products 
    WHERE is_active = true 
    AND stock_quantity < low_stock_threshold
  );
END;
$$ LANGUAGE plpgsql;

-- Get revenue for last 30 days
CREATE OR REPLACE FUNCTION get_revenue_last_30_days()
RETURNS TABLE(date DATE, revenue NUMERIC) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    DATE(created_at) as date,
    SUM(total_amount) as revenue
  FROM orders
  WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
  AND payment_status = 'paid'
  GROUP BY DATE(created_at)
  ORDER BY date;
END;
$$ LANGUAGE plpgsql;

-- Get top products by units sold
CREATE OR REPLACE FUNCTION get_top_products_by_units(limit_count INT DEFAULT 5)
RETURNS TABLE(
  product_id BIGINT,
  product_name TEXT,
  units_sold BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    oi.product_id,
    p.name as product_name,
    SUM(oi.quantity) as units_sold
  FROM order_items oi
  JOIN products p ON p.id = oi.product_id
  JOIN orders o ON o.id = oi.order_id
  WHERE o.status NOT IN ('cancelled', 'refunded')
  GROUP BY oi.product_id, p.name
  ORDER BY units_sold DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Decrement product stock (with stock validation)
CREATE OR REPLACE FUNCTION decrement_stock(product_id BIGINT, quantity INT)
RETURNS VOID AS $$
BEGIN
  UPDATE products
  SET stock_quantity = stock_quantity - quantity,
      updated_at = now()
  WHERE id = product_id
  AND stock_quantity >= quantity;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient stock for product %', product_id;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Increment product stock (for order cancellations/returns)
CREATE OR REPLACE FUNCTION increment_stock(product_id BIGINT, quantity INT)
RETURNS VOID AS $$
BEGIN
  UPDATE products
  SET stock_quantity = stock_quantity + quantity,
      updated_at = now()
  WHERE id = product_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product % not found', product_id;
  END IF;
END;
$$ LANGUAGE plpgsql;
