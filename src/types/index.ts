// Database types
export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: 'customer' | 'manager' | 'admin';
  is_blocked: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
  image_url: string | null;
  description: string | null;
  display_order: number;
  is_active: boolean;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  slug: string;
  category_id: number | null;
  brand: string;
  short_description: string | null;
  description: string | null;
  mrp: number;
  sell_price: number;
  cost_price: number | null;
  gst_percent: number;
  hsn_code: string;
  stock_quantity: number;
  low_stock_threshold: number;
  weight_grams: number | null;
  is_active: boolean;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  rating_avg: number;
  rating_count: number;
  tags: string[] | null;
  meta_title: string | null;
  meta_description: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  alt_text: string | null;
  display_order: number;
  is_primary: boolean;
  cloudinary_id: string | null;
  blur_data_url: string | null;
}

export interface ProductSpecification {
  id: number;
  product_id: number;
  spec_key: string;
  spec_value: string;
  display_order: number;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  variant_type: string;
  variant_value: string;
  sku_suffix: string | null;
  price_modifier: number;
  stock_quantity: number;
  image_url: string | null;
}

export interface Address {
  id: number;
  user_id: string;
  label: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
  created_at: string;
}

export interface Coupon {
  id: number;
  code: string;
  description: string | null;
  discount_type: 'percentage' | 'flat';
  discount_value: number;
  min_order_value: number;
  max_discount_cap: number | null;
  usage_limit: number | null;
  per_user_limit: number;
  used_count: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: string | null;
  guest_email: string | null;
  address_id: number | null;
  address_snapshot: any;
  status: 'pending' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'return_requested' | 'returned' | 'refunded';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_method: string | null;
  payment_gateway: string | null;
  payment_gateway_order_id: string | null;
  payment_gateway_txn_id: string | null;
  subtotal: number;
  coupon_code: string | null;
  coupon_id: number | null;
  discount_amount: number;
  shipping_amount: number;
  cod_fee: number;
  gst_amount: number;
  total_amount: number;
  notes: string | null;
  tracking_number: string | null;
  courier_name: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  variant_id: number | null;
  product_name: string;
  product_sku: string;
  image_url: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  gst_percent: number;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: string;
  order_id: number | null;
  rating: number;
  title: string | null;
  body: string | null;
  is_verified_purchase: boolean;
  is_approved: boolean;
  helpful_count: number;
  image_urls: string[] | null;
  admin_reply: string | null;
  admin_replied_at: string | null;
  created_at: string;
}

export interface Wishlist {
  id: number;
  user_id: string;
  product_id: number;
  added_at: string;
}

export interface CartItem {
  id: number;
  user_id: string;
  product_id: number;
  variant_id: number | null;
  quantity: number;
  added_at: string;
}

export interface Notification {
  id: number;
  user_id: string;
  type: string;
  title: string;
  body: string;
  is_read: boolean;
  link: string | null;
  created_at: string;
}

export interface Banner {
  id: number;
  title: string | null;
  image_url: string;
  mobile_image_url: string | null;
  link: string | null;
  display_order: number;
  is_active: boolean;
  active_from: string | null;
  active_to: string | null;
  created_at: string;
}

export interface StockNotification {
  id: number;
  product_id: number;
  email: string;
  notified: boolean;
  created_at: string;
}

export interface PaymentEvent {
  id: number;
  order_id: number | null;
  event_type: string;
  gateway: string;
  gateway_order_id: string | null;
  gateway_txn_id: string | null;
  payload: any;
  processed: boolean;
  error: string | null;
  created_at: string;
}

export interface SiteSettings {
  key: string;
  value: any;
  updated_at: string;
}

// Extended types with relations
export interface ProductWithImages extends Product {
  images: ProductImage[];
  category?: Category;
  specifications?: ProductSpecification[];
  variants?: ProductVariant[];
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
  profile?: Profile;
}

export interface ReviewWithUser extends Review {
  profile: Profile;
}

// API Response types
export interface ApiError {
  error: string;
  code: string;
  details?: Record<string, string>;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  total_pages: number;
}

// Form types
export interface ProductFormData {
  name: string;
  sku: string;
  brand: string;
  category_id: number | null;
  short_description: string;
  description: string;
  mrp: number;
  sell_price: number;
  cost_price: number | null;
  gst_percent: number;
  hsn_code: string;
  stock_quantity: number;
  low_stock_threshold: number;
  weight_grams: number | null;
  is_active: boolean;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  tags: string[];
  meta_title: string;
  meta_description: string;
}

export interface AddressFormData {
  label: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

export interface CouponFormData {
  code: string;
  description: string;
  discount_type: 'percentage' | 'flat';
  discount_value: number;
  min_order_value: number;
  max_discount_cap: number | null;
  usage_limit: number | null;
  per_user_limit: number;
  is_active: boolean;
  expires_at: string | null;
}
