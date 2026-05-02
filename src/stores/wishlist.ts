import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WishlistStore {
  items: Set<number>;
  toggle: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  hydrate: (ids: number[]) => void;
  clear: () => void;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: new Set<number>(),

      toggle: (productId) => {
        set((state) => {
          const newSet = new Set(state.items);
          if (newSet.has(productId)) {
            newSet.delete(productId);
          } else {
            newSet.add(productId);
          }
          return { items: newSet };
        });
      },

      isWishlisted: (productId) => {
        return get().items.has(productId);
      },

      hydrate: (ids) => {
        set({ items: new Set(ids) });
      },

      clear: () => {
        set({ items: new Set() });
      },
    }),
    {
      name: 'scf-wishlist',
      partialize: (state) => ({
        items: Array.from(state.items),
      }),
      merge: (persistedState: any, currentState) => ({
        ...currentState,
        items: new Set(persistedState?.items || []),
      }),
    }
  )
);
