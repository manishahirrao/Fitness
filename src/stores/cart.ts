import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Product {
  id: number;
  name: string;
  slug: string;
  sell_price: number;
  mrp: number;
  image_url: string | null;
  stock_quantity: number;
}

interface ProductVariant {
  id: number;
  variant_type: string;
  variant_value: string;
  price_modifier: number;
  stock_quantity: number;
}

interface CartItem {
  product: Product;
  variant?: ProductVariant;
  quantity: number;
}

interface AppliedCoupon {
  code: string;
  discount_type: 'percentage' | 'flat';
  discount_value: number;
  max_discount_cap?: number;
}

interface CartStore {
  items: CartItem[];
  coupon: AppliedCoupon | null;
  
  // Actions
  addItem: (product: Product, variant?: ProductVariant, qty?: number) => void;
  removeItem: (productId: number, variantId?: number) => void;
  updateQuantity: (productId: number, variantId: number | null, qty: number) => void;
  applyCoupon: (coupon: AppliedCoupon) => void;
  removeCoupon: () => void;
  clearCart: () => void;
  recalculate: () => void;
  
  // Computed values
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  total: number;
}

const FREE_SHIPPING_THRESHOLD = 499;
const DEFAULT_SHIPPING_FEE = 49;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      itemCount: 0,
      subtotal: 0,
      discountAmount: 0,
      shippingAmount: 0,
      total: 0,

      recalculate: () => {
        const state = get();
        const subtotal = state.items.reduce((sum, item) => {
          const price = item.product.sell_price + (item.variant?.price_modifier || 0);
          return sum + price * item.quantity;
        }, 0);

        const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);

        let discountAmount = 0;
        if (state.coupon) {
          if (state.coupon.discount_type === 'percentage') {
            discountAmount = (subtotal * state.coupon.discount_value) / 100;
            if (state.coupon.max_discount_cap) {
              discountAmount = Math.min(discountAmount, state.coupon.max_discount_cap);
            }
          } else {
            discountAmount = state.coupon.discount_value;
          }
        }

        const shippingAmount = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : DEFAULT_SHIPPING_FEE;
        const total = subtotal - discountAmount + shippingAmount;

        set({ itemCount, subtotal, discountAmount, shippingAmount, total });
      },

      addItem: (product, variant, qty = 1) => {
        set((state) => {
          const existingItemIndex = state.items.findIndex(
            (item) =>
              item.product.id === product.id &&
              item.variant?.id === variant?.id
          );

          if (existingItemIndex > -1) {
            const newItems = [...state.items];
            newItems[existingItemIndex].quantity += qty;
            return { items: newItems };
          }

          return {
            items: [...state.items, { product, variant, quantity: qty }],
          };
        });
        get().recalculate();
      },

      removeItem: (productId, variantId) => {
        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(
                item.product.id === productId &&
                item.variant?.id === variantId
              )
          ),
        }));
        get().recalculate();
      },

      updateQuantity: (productId, variantId, qty) => {
        if (qty <= 0) {
          get().removeItem(productId, variantId ?? undefined);
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId && item.variant?.id === variantId
              ? { ...item, quantity: qty }
              : item
          ),
        }));
        get().recalculate();
      },

      applyCoupon: (coupon) => {
        set({ coupon });
        get().recalculate();
      },

      removeCoupon: () => {
        set({ coupon: null });
        get().recalculate();
      },

      clearCart: () => {
        set({ items: [], coupon: null, itemCount: 0, subtotal: 0, discountAmount: 0, shippingAmount: 0, total: 0 });
      },
    }),
    {
      name: 'scf-cart',
      partialize: (state) => ({
        items: state.items,
        coupon: state.coupon,
      }),
    }
  )
);
