import { createClient } from '@/lib/supabase/server';
import type { Product } from '@/types';

const PRODUCTS_PER_PAGE = 24;

interface SearchFilters {
  minPrice?: number;
  maxPrice?: number;
  brands?: string[];
  rating?: number;
  inStock?: boolean;
  sort?: string;
  page?: number;
}

/**
 * Search products using full-text search
 */
export async function searchProducts(
  query: string,
  filters: SearchFilters = {}
): Promise<{ products: Product[]; totalCount: number; totalPages: number }> {
  const supabase = await createClient();
  const page = filters.page || 1;
  const offset = (page - 1) * PRODUCTS_PER_PAGE;

  // Build query with full-text search
  let dbQuery = supabase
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
    .or(`name.ilike.%${query}%,brand.ilike.%${query}%,short_description.ilike.%${query}%`);

  // Apply filters
  if (filters.minPrice !== undefined) {
    dbQuery = dbQuery.gte('sell_price', filters.minPrice);
  }

  if (filters.maxPrice !== undefined) {
    dbQuery = dbQuery.lte('sell_price', filters.maxPrice);
  }

  if (filters.brands && filters.brands.length > 0) {
    dbQuery = dbQuery.in('brand', filters.brands);
  }

  if (filters.rating !== undefined) {
    dbQuery = dbQuery.gte('rating_avg', filters.rating);
  }

  if (filters.inStock) {
    dbQuery = dbQuery.gt('stock_quantity', 0);
  }

  // Apply sorting
  switch (filters.sort) {
    case 'price_asc':
      dbQuery = dbQuery.order('sell_price', { ascending: true });
      break;
    case 'price_desc':
      dbQuery = dbQuery.order('sell_price', { ascending: false });
      break;
    case 'rating':
      dbQuery = dbQuery.order('rating_avg', { ascending: false });
      break;
    case 'newest':
      dbQuery = dbQuery.order('created_at', { ascending: false });
      break;
    default:
      // Relevance: featured first, then best sellers, then by rating
      dbQuery = dbQuery
        .order('is_featured', { ascending: false })
        .order('is_best_seller', { ascending: false })
        .order('rating_avg', { ascending: false });
  }

  // Apply pagination
  dbQuery = dbQuery.range(offset, offset + PRODUCTS_PER_PAGE - 1);

  const { data, error, count } = await dbQuery;

  if (error) {
    console.error('Error searching products:', error);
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
 * Get unique brands from search results (for filter options)
 */
export async function getSearchBrands(query: string): Promise<string[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select('brand')
    .eq('is_active', true)
    .or(`name.ilike.%${query}%,brand.ilike.%${query}%,short_description.ilike.%${query}%`)
    .order('brand');

  if (error) {
    console.error('Error fetching search brands:', error);
    return [];
  }

  // Get unique brands
  const brands = [...new Set(data.map((p) => p.brand))].filter(Boolean);
  return brands;
}

/**
 * Get price range from search results (for filter options)
 */
export async function getSearchPriceRange(
  query: string
): Promise<{ min: number; max: number }> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select('sell_price')
    .eq('is_active', true)
    .or(`name.ilike.%${query}%,brand.ilike.%${query}%,short_description.ilike.%${query}%`)
    .order('sell_price', { ascending: true });

  if (error || !data || data.length === 0) {
    return { min: 0, max: 50000 };
  }

  const prices = data.map((p) => p.sell_price);
  return {
    min: Math.floor(Math.min(...prices) / 100) * 100,
    max: Math.ceil(Math.max(...prices) / 100) * 100,
  };
}
