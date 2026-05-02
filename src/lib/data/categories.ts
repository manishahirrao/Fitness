import { createClient } from '@/lib/supabase/server';
import type { Category, Product } from '@/types';

const PRODUCTS_PER_PAGE = 24;

interface ProductFilters {
  minPrice?: number;
  maxPrice?: number;
  brands?: string[];
  rating?: number;
  inStock?: boolean;
  sort?: string;
  page?: number;
}

/**
 * Fetch category by slug
 */
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error) {
    console.error('Error fetching category:', error);
    return null;
  }

  return data;
}

/**
 * Fetch all active category slugs for static generation
 * Note: This uses a direct Supabase client without cookies for build-time generation
 */
export async function getAllCategorySlugs(): Promise<string[]> {
  // Use anon key for build-time static generation
  const { createClient } = await import('@supabase/supabase-js');
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  
  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  const { data, error } = await supabase
    .from('categories')
    .select('slug')
    .eq('is_active', true);

  if (error) {
    console.error('Error fetching category slugs:', error);
    return [];
  }

  return data.map((cat) => cat.slug);
}

/**
 * Fetch products for a category with filters
 */
export async function getCategoryProducts(
  categoryId: number,
  filters: ProductFilters = {}
): Promise<{ products: Product[]; totalCount: number; totalPages: number }> {
  const supabase = await createClient();
  const page = filters.page || 1;
  const offset = (page - 1) * PRODUCTS_PER_PAGE;

  // Build query
  let query = supabase
    .from('products')
    .select(
      `
      id,
      sku,
      name,
      slug,
      category_id,
      brand,
      short_description,
      mrp,
      sell_price,
      stock_quantity,
      is_active,
      is_featured,
      is_best_seller,
      is_new_arrival,
      rating_avg,
      rating_count,
      created_at,
      updated_at,
      image_url:product_images!product_images_product_id_fkey(image_url)
    `,
      { count: 'exact' }
    )
    .eq('is_active', true)
    .eq('category_id', categoryId);

  // Apply filters
  if (filters.minPrice !== undefined) {
    query = query.gte('sell_price', filters.minPrice);
  }

  if (filters.maxPrice !== undefined) {
    query = query.lte('sell_price', filters.maxPrice);
  }

  if (filters.brands && filters.brands.length > 0) {
    query = query.in('brand', filters.brands);
  }

  if (filters.rating !== undefined) {
    query = query.gte('rating_avg', filters.rating);
  }

  if (filters.inStock) {
    query = query.gt('stock_quantity', 0);
  }

  // Apply sorting
  switch (filters.sort) {
    case 'price_asc':
      query = query.order('sell_price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('sell_price', { ascending: false });
      break;
    case 'rating':
      query = query.order('rating_avg', { ascending: false });
      break;
    case 'newest':
      query = query.order('created_at', { ascending: false });
      break;
    default:
      // Relevance: featured first, then best sellers, then by rating
      query = query
        .order('is_featured', { ascending: false })
        .order('is_best_seller', { ascending: false })
        .order('rating_avg', { ascending: false });
  }

  // Apply pagination
  query = query.range(offset, offset + PRODUCTS_PER_PAGE - 1);

  const { data, error, count } = await query;

  if (error) {
    console.error('Error fetching category products:', error);
    return { products: [], totalCount: 0, totalPages: 0 };
  }

  // Transform the data to include image_url directly
  const products = (data || []).map((product: any) => ({
    ...product,
    image_url: product.image_url?.[0]?.image_url || null,
  }));

  const totalCount = count || 0;
  const totalPages = Math.ceil(totalCount / PRODUCTS_PER_PAGE);

  return { products, totalCount, totalPages };
}

/**
 * Get unique brands for a category (for filter options)
 */
export async function getCategoryBrands(categoryId: number): Promise<string[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select('brand')
    .eq('category_id', categoryId)
    .eq('is_active', true)
    .order('brand');

  if (error) {
    console.error('Error fetching category brands:', error);
    return [];
  }

  // Get unique brands
  const brands = [...new Set(data.map((p) => p.brand))].filter(Boolean);
  return brands;
}

/**
 * Get price range for a category (for filter options)
 */
export async function getCategoryPriceRange(
  categoryId: number
): Promise<{ min: number; max: number }> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select('sell_price')
    .eq('category_id', categoryId)
    .eq('is_active', true)
    .order('sell_price', { ascending: true });

  if (error || !data || data.length === 0) {
    return { min: 0, max: 50000 };
  }

  const prices = data.map((p) => p.sell_price);
  return {
    min: Math.floor(Math.min(...prices) / 100) * 100, // Round down to nearest 100
    max: Math.ceil(Math.max(...prices) / 100) * 100, // Round up to nearest 100
  };
}
