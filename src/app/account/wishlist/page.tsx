'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { StoreLayout } from '@/components/layout/store-layout';
import { ProductCard } from '@/components/products/product-card';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth';
import { useWishlistStore } from '@/stores/wishlist';
import { createClient } from '@/lib/supabase/client';
import type { Product } from '@/types';

export default function WishlistPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items: wishlistItems } = useWishlistStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Redirect if not authenticated
    if (!user) {
      router.push('/login?redirect=/account/wishlist');
      return;
    }

    // Fetch wishlist products
    const fetchWishlistProducts = async () => {
      if (wishlistItems.size === 0) {
        setIsLoading(false);
        return;
      }

      try {
        const supabase = createClient();
        const productIds = Array.from(wishlistItems);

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
          .in('id', productIds)
          .eq('is_active', true);

        if (error) {
          console.error('Error fetching wishlist products:', error);
        } else {
          // Transform the data to include image_url directly
          const transformedProducts = (data || []).map((product: any) => ({
            ...product,
            image_url: product.image_url?.[0]?.image_url || null,
          }));
          setProducts(transformedProducts);
        }
      } catch (error) {
        console.error('Error fetching wishlist:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWishlistProducts();
  }, [user, wishlistItems, router]);

  // Loading State
  if (isLoading) {
    return (
      <StoreLayout>
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your wishlist...</p>
          </div>
        </div>
      </StoreLayout>
    );
  }

  // Empty Wishlist State
  if (products.length === 0) {
    return (
      <StoreLayout>
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="h-16 w-16 text-gray-400" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Your wishlist is empty</h1>
            <p className="text-gray-600 mb-8">
              Save your favorite products to your wishlist and shop them later
            </p>
            <Button asChild size="lg">
              <Link href="/">
                <ShoppingBag className="mr-2 h-5 w-5" />
                Browse Products
              </Link>
            </Button>
          </div>
        </div>
      </StoreLayout>
    );
  }

  return (
    <StoreLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Wishlist</h1>
          <p className="text-gray-600">
            {products.length} {products.length === 1 ? 'item' : 'items'} in your wishlist
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </StoreLayout>
  );
}
