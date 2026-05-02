import { createClient } from '@/lib/supabase/server';
import type { Banner, Category, Product } from '@/types';

/**
 * Fetch active banners for homepage carousel
 * Filters by active status and date range
 */
export async function getActiveBanners(): Promise<Banner[]> {
  const supabase = await createClient();
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('banners')
    .select('*')
    .eq('is_active', true)
    .or(`active_from.is.null,active_from.lte.${now}`)
    .or(`active_to.is.null,active_to.gte.${now}`)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching banners:', error);
    return [];
  }

  return data || [];
}

/**
 * Fetch top-level categories for homepage grid
 * Only active categories with no parent
 */
export async function getTopCategories(): Promise<Category[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .is('parent_id', null)
    .order('display_order', { ascending: true })
    .limit(8);

  if (error) {
    console.error('Error fetching categories:', error);
    return [];
  }

  return data || [];
}

/**
 * Fetch featured products for homepage
 */
export async function getFeaturedProducts(limit: number = 8): Promise<Product[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select(`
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
      rating_avg,
      rating_count,
      created_at,
      updated_at,
      image_url:product_images!product_images_product_id_fkey(image_url)
    `)
    .eq('is_active', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching featured products:', error);
    return [];
  }

  // Transform the data to include image_url directly
  return (data || []).map((product: any) => ({
    ...product,
    image_url: product.image_url?.[0]?.image_url || null,
  }));
}

/**
 * Fetch best seller products for homepage
 */
export async function getBestSellerProducts(limit: number = 8): Promise<Product[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select(`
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
      is_best_seller,
      rating_avg,
      rating_count,
      created_at,
      updated_at,
      image_url:product_images!product_images_product_id_fkey(image_url)
    `)
    .eq('is_active', true)
    .eq('is_best_seller', true)
    .order('rating_avg', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching best seller products:', error);
    return [];
  }

  // Transform the data to include image_url directly
  return (data || []).map((product: any) => ({
    ...product,
    image_url: product.image_url?.[0]?.image_url || null,
  }));
}

/**
 * Fetch new arrival products for homepage
 */
export async function getNewArrivalProducts(limit: number = 8): Promise<Product[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select(`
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
      is_new_arrival,
      rating_avg,
      rating_count,
      created_at,
      updated_at,
      image_url:product_images!product_images_product_id_fkey(image_url)
    `)
    .eq('is_active', true)
    .eq('is_new_arrival', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching new arrival products:', error);
    return [];
  }

  // Transform the data to include image_url directly
  return (data || []).map((product: any) => ({
    ...product,
    image_url: product.image_url?.[0]?.image_url || null,
  }));
}

/**
 * Fetch all homepage data in parallel
 * Used for ISR page generation
 */
export async function getHomepageData() {
  const [banners, categories, featuredProducts, bestSellerProducts, newArrivalProducts] =
    await Promise.all([
      getActiveBanners(),
      getTopCategories(),
      getFeaturedProducts(8),
      getBestSellerProducts(8),
      getNewArrivalProducts(8),
    ]);

  return {
    banners,
    categories,
    featuredProducts,
    bestSellerProducts,
    newArrivalProducts,
  };
}
