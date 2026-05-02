import { createClient } from '@/lib/supabase/server';
import type { Product, ProductImage, ProductSpecification, ProductVariant, Category } from '@/types';

export interface ProductDetail extends Product {
  images: ProductImage[];
  specifications: ProductSpecification[];
  variants: ProductVariant[];
  category: Category | null;
}

/**
 * Fetch product by slug with all related data
 */
export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from('products')
    .select(`
      *,
      images:product_images(
        id,
        image_url,
        alt_text,
        display_order,
        is_primary
      ),
      specifications:product_specifications(
        id,
        spec_key,
        spec_value,
        display_order
      ),
      variants:product_variants(
        id,
        variant_type,
        variant_value,
        sku_suffix,
        price_modifier,
        stock_quantity,
        image_url
      ),
      category:categories(
        id,
        name,
        slug,
        parent_id
      )
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error) {
    console.error('Error fetching product:', error);
    return null;
  }

  // Sort images by display_order, primary first
  const sortedImages = (product.images || []).sort((a: ProductImage, b: ProductImage) => {
    if (a.is_primary && !b.is_primary) return -1;
    if (!a.is_primary && b.is_primary) return 1;
    return a.display_order - b.display_order;
  });

  // Sort specifications by display_order
  const sortedSpecs = (product.specifications || []).sort(
    (a: ProductSpecification, b: ProductSpecification) => a.display_order - b.display_order
  );

  return {
    ...product,
    images: sortedImages,
    specifications: sortedSpecs,
    variants: product.variants || [],
    category: product.category || null,
  };
}

/**
 * Fetch all active product slugs for static generation
 */
export async function getAllProductSlugs(): Promise<string[]> {
  // Use anon key for build-time static generation
  const { createClient } = await import('@supabase/supabase-js');
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  
  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  const { data, error } = await supabase
    .from('products')
    .select('slug')
    .eq('is_active', true);

  if (error) {
    console.error('Error fetching product slugs:', error);
    return [];
  }

  return data.map((p) => p.slug);
}

/**
 * Fetch similar products (same category, excluding current product)
 */
export async function getSimilarProducts(
  productId: number,
  categoryId: number | null,
  limit: number = 8
): Promise<Product[]> {
  if (!categoryId) return [];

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
      is_best_seller,
      is_new_arrival,
      rating_avg,
      rating_count,
      created_at,
      updated_at,
      image_url:product_images!product_images_product_id_fkey(image_url)
    `)
    .eq('category_id', categoryId)
    .eq('is_active', true)
    .neq('id', productId)
    .order('rating_avg', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching similar products:', error);
    return [];
  }

  // Transform the data to include image_url directly
  const products = (data || []).map((product: any) => ({
    ...product,
    image_url: product.image_url?.[0]?.image_url || null,
  }));

  return products;
}

/**
 * Fetch frequently bought together products
 * For MVP: returns random products from same category
 * TODO: Implement based on actual order data
 */
export async function getFrequentlyBoughtTogether(
  productId: number,
  categoryId: number | null,
  limit: number = 4
): Promise<Product[]> {
  if (!categoryId) return [];

  const supabase = await createClient();

  // For MVP, just get random products from same category
  // In production, this would be based on order_items analysis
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
      rating_avg,
      rating_count,
      image_url:product_images!product_images_product_id_fkey(image_url)
    `)
    .eq('category_id', categoryId)
    .eq('is_active', true)
    .neq('id', productId)
    .gt('stock_quantity', 0)
    .limit(limit);

  if (error) {
    console.error('Error fetching frequently bought together:', error);
    return [];
  }

  // Transform the data
  const products = (data || []).map((product: any) => ({
    ...product,
    image_url: product.image_url?.[0]?.image_url || null,
  }));

  return products;
}
