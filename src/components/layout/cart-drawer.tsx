'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShoppingCart, X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useCartStore } from '@/stores/cart';
import { toast } from 'sonner';

interface CartDrawerProps {
  children?: React.ReactNode;
}

export function CartDrawer({ children }: CartDrawerProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { items, itemCount, subtotal, discountAmount, shippingAmount, total, updateQuantity, removeItem, coupon } = useCartStore();

  const handleUpdateQuantity = (productId: number, variantId: number | null, newQty: number) => {
    const item = items.find(
      (i) => i.product.id === productId && (i.variant?.id ?? null) === variantId
    );

    if (!item) return;

    if (newQty > item.product.stock_quantity) {
      toast.error(`Only ${item.product.stock_quantity} units available`);
      return;
    }

    if (newQty < 1) {
      handleRemoveItem(productId, variantId);
      return;
    }

    updateQuantity(productId, variantId, newQty);
  };

  const handleRemoveItem = (productId: number, variantId: number | null) => {
    removeItem(productId, variantId ?? undefined);
    toast.success('Item removed from cart');
  };

  const handleViewCart = () => {
    setOpen(false);
    router.push('/cart');
  };

  const handleCheckout = () => {
    setOpen(false);
    router.push('/checkout');
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {children || (
          <button className="relative">
            <ShoppingCart className="h-6 w-6 text-gray-600" />
            {itemCount > 0 && (
              <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                {itemCount}
              </Badge>
            )}
          </button>
        )}
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center space-x-2">
            <ShoppingBag className="h-5 w-5" />
            <span>Shopping Cart</span>
            {itemCount > 0 && (
              <Badge variant="secondary">{itemCount} {itemCount === 1 ? 'item' : 'items'}</Badge>
            )}
          </SheetTitle>
          <SheetDescription>
            {itemCount > 0 ? 'Review your items before checkout' : 'Your cart is empty'}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          // Empty State
          <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center">
              <ShoppingCart className="h-12 w-12 text-gray-400" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Your cart is empty</h3>
              <p className="text-sm text-gray-600 mb-4">
                Add items to get started
              </p>
              <Button onClick={() => setOpen(false)} asChild>
                <Link href="/">Continue Shopping</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {items.map((item) => {
                const itemPrice = item.product.sell_price + (item.variant?.price_modifier || 0);
                const lineTotal = itemPrice * item.quantity;

                return (
                  <div key={`${item.product.id}-${item.variant?.id || 'no-variant'}`} className="flex space-x-4">
                    {/* Product Image */}
                    <Link
                      href={`/product/${item.product.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex-shrink-0"
                    >
                      <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden">
                        {item.product.image_url ? (
                          <Image
                            src={item.product.image_url}
                            alt={item.product.name}
                            width={80}
                            height={80}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingBag className="h-8 w-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </Link>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/product/${item.product.slug}`}
                        onClick={() => setOpen(false)}
                        className="block"
                      >
                        <h4 className="text-sm font-medium text-gray-900 line-clamp-2 hover:text-blue-600">
                          {item.product.name}
                        </h4>
                      </Link>
                      {item.variant && (
                        <p className="text-xs text-gray-600 mt-1">
                          {item.variant.variant_type}: {item.variant.variant_value}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-sm font-semibold text-gray-900">
                          ₹{itemPrice.toLocaleString('en-IN')}
                        </p>
                        {/* Quantity Stepper */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.product.id,
                                item.variant?.id ?? null,
                                item.quantity - 1
                              )
                            }
                            className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-sm font-medium w-8 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.product.id,
                                item.variant?.id ?? null,
                                item.quantity + 1
                              )
                            }
                            disabled={item.quantity >= item.product.stock_quantity}
                            className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-gray-600">
                          Total: ₹{lineTotal.toLocaleString('en-IN')}
                        </p>
                        <button
                          onClick={() =>
                            handleRemoveItem(item.product.id, item.variant?.id ?? null)
                          }
                          className="text-red-600 hover:text-red-700 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <Separator />

            {/* Order Summary */}
            <div className="space-y-3 py-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {coupon && discountAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Discount ({coupon.code})</span>
                  <span className="font-medium text-green-600">
                    -₹{discountAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="font-medium">
                  {shippingAmount === 0 ? (
                    <span className="text-green-600">FREE</span>
                  ) : (
                    `₹${shippingAmount.toLocaleString('en-IN')}`
                  )}
                </span>
              </div>
              {shippingAmount > 0 && (
                <p className="text-xs text-gray-600">
                  Add ₹{(499 - subtotal).toLocaleString('en-IN')} more for FREE shipping
                </p>
              )}
              <Separator />
              <div className="flex justify-between text-base font-semibold">
                <span>Total</span>
                <span className="text-blue-600">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-4 border-t">
              <Button onClick={handleCheckout} className="w-full" size="lg">
                Proceed to Checkout
              </Button>
              <Button onClick={handleViewCart} variant="outline" className="w-full" size="lg">
                View Cart
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
