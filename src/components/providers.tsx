'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import { useWishlistStore } from '@/stores/wishlist';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      refetchOnWindowFocus: false,
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    setMounted(true);

    // Check initial session
    const initializeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        // Fetch user profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          useAuthStore.getState().setSession(session.user, profile);

          // Sync wishlist from database
          const { data: wishlistData } = await supabase
            .from('wishlists')
            .select('product_id')
            .eq('user_id', session.user.id);

          if (wishlistData) {
            const productIds = wishlistData.map((item) => item.product_id);
            useWishlistStore.getState().hydrate(productIds);
          }

          // Sync cart from database
          const { data: cartData } = await supabase
            .from('cart_items')
            .select(`
              *,
              product:products(*),
              variant:product_variants(*)
            `)
            .eq('user_id', session.user.id);

          if (cartData && cartData.length > 0) {
            // Merge database cart with local cart
            cartData.forEach((item: any) => {
              if (item.product) {
                useCartStore.getState().addItem(
                  item.product,
                  item.variant,
                  item.quantity
                );
              }
            });
          }
        }
      } else {
        // No session, set loading to false
        useAuthStore.getState().setSession(null, null);
      }
    };

    initializeAuth();

    // Subscribe to auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        // Fetch user profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          useAuthStore.getState().setSession(session.user, profile);

          // Sync wishlist from database
          const { data: wishlistData } = await supabase
            .from('wishlists')
            .select('product_id')
            .eq('user_id', session.user.id);

          if (wishlistData) {
            const productIds = wishlistData.map((item) => item.product_id);
            useWishlistStore.getState().hydrate(productIds);
          }

          // Sync cart from database
          const { data: cartData } = await supabase
            .from('cart_items')
            .select(`
              *,
              product:products(*),
              variant:product_variants(*)
            `)
            .eq('user_id', session.user.id);

          if (cartData && cartData.length > 0) {
            // Merge database cart with local cart
            cartData.forEach((item: any) => {
              if (item.product) {
                useCartStore.getState().addItem(
                  item.product,
                  item.variant,
                  item.quantity
                );
              }
            });
          }
        }
      } else if (event === 'SIGNED_OUT') {
        // Clear all stores on logout
        useAuthStore.getState().logout();
        useCartStore.getState().clearCart();
        useWishlistStore.getState().clear();
      }
    });

    // Cleanup subscription
    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}
