'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { StoreLayout } from '@/components/layout/store-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useCartStore } from '@/stores/cart';
import { toast } from 'sonner';

export default function CartPage() {
  const router = useRouter();
  const { items, itemCount, subtotal, discountAmount, shippingAmount, total, coupon, updateQuantity, removeItem, removeCoupon } = useCartStore();
  const [couponCode, setCouponCode] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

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

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }

    setIsApplyingCoupon(true);
    try {
      // TODO: Call API to validate coupon
      // const response = await fetch('/api/coupons/validate', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ code: couponCode, subtotal }),
      // });
      // const data = await response.json();
      // if (response.ok) {
      //   applyCoupon(data.coupon);
      //   toast.success('Coupon applied successfully');
      //   setCouponCode('');
      // } else {
      //   toast.error(data.error || 'Invalid coupon code');
      // }
      
      // Mock implementation for now
      toast.info('Coupon validation API not yet implemented');
    } catch (error) {
      toast.error('Failed to apply coupon');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    toast.success('Coupon removed');
  };

  const handleCheckout = () => {
    router.push('/checkout');
  };

  // Empty Cart State
  if (items.length === 0) {
    return (
      <StoreLayout>
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="h-16 w-16 text-gray-400" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h1>
            <p className="text-gray-600 mb-8">
              Looks like you haven't added anything to your cart yet
            </p>
            <Button asChild size="lg">
              <Link href="/">
                Browse Products
                <ArrowRight className="ml-2 h-5 w-5" />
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Shopping Cart</h1>
          <p className="text-gray-600">
            {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const itemPrice = item.product.sell_price + (item.variant?.price_modifier || 0);
              const lineTotal = itemPrice * item.quantity;

              return (
                <div
                  key={`${item.product.id}-${item.variant?.id || 'no-variant'}`}
                  className="bg-white rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex space-x-4">
                    {/* Product Image */}
                    <Link
                      href={`/product/${item.product.slug}`}
                      className="flex-shrink-0"
                    >
                      <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden">
                        {item.product.image_url ? (
                          <Image
                            src={item.product.image_url}
                            alt={item.product.name}
                            width={96}
                            height={96}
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
                        className="block"
                      >
                        <h3 className="text-lg font-medium text-gray-900 hover:text-blue-600 line-clamp-2">
                          {item.product.name}
                        </h3>
                      </Link>
                      {item.variant && (
                        <p className="text-sm text-gray-600 mt-1">
                          {item.variant.variant_type}: {item.variant.variant_value}
                        </p>
                      )}
                      <p className="text-lg font-semibold text-gray-900 mt-2">
                        ₹{itemPrice.toLocaleString('en-IN')}
                      </p>

                      {/* Quantity and Actions */}
                      <div className="flex items-center justify-between mt-4">
                        {/* Quantity Stepper */}
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.product.id,
                                item.variant?.id ?? null,
                                item.quantity - 1
                              )
                            }
                            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="text-base font-medium w-12 text-center">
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
                            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Line Total and Remove */}
                        <div className="flex items-center space-x-4">
                          <p className="text-lg font-semibold text-gray-900">
                            ₹{lineTotal.toLocaleString('en-IN')}
                          </p>
                          <button
                            onClick={() =>
                              handleRemoveItem(item.product.id, item.variant?.id ?? null)
                            }
                            className="text-red-600 hover:text-red-700 transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Continue Shopping Link */}
            <Link
              href="/"
              className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
            >
              <ArrowRight className="h-4 w-4 mr-2 rotate-180" />
              Continue Shopping
            </Link>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>

              {/* Coupon Code */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Coupon Code
                </label>
                {coupon ? (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
                    <div>
                      <p className="text-sm font-medium text-green-900">{coupon.code}</p>
                      <p className="text-xs text-green-700">
                        -₹{discountAmount.toLocaleString('en-IN')} discount applied
                      </p>
                    </div>
                    <button
                      onClick={handleRemoveCoupon}
                      className="text-red-600 hover:text-red-700"
                      aria-label="Remove coupon"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex space-x-2">
                    <Input
                      type="text"
                      placeholder="Enter code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleApplyCoupon}
                      disabled={isApplyingCoupon || !couponCode.trim()}
                      variant="outline"
                    >
                      {isApplyingCoupon ? 'Applying...' : 'Apply'}
                    </Button>
                  </div>
                )}
              </div>

              <Separator className="my-4" />

              {/* Price Breakdown */}
              <div className="space-y-3">
                <div className="flex justify-between text-base">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {coupon && discountAmount > 0 && (
                  <div className="flex justify-between text-base">
                    <span className="text-gray-600">Discount</span>
                    <span className="font-medium text-green-600">
                      -₹{discountAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-base">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">
                    {shippingAmount === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      `₹${shippingAmount.toLocaleString('en-IN')}`
                    )}
                  </span>
                </div>
                {shippingAmount > 0 && subtotal < 499 && (
                  <p className="text-xs text-gray-600">
                    Add ₹{(499 - subtotal).toLocaleString('en-IN')} more for FREE shipping
                  </p>
                )}
              </div>

              <Separator className="my-4" />

              {/* Total */}
              <div className="flex justify-between text-xl font-bold mb-6">
                <span>Total</span>
                <span className="text-blue-600">₹{total.toLocaleString('en-IN')}</span>
              </div>

              {/* Checkout Button */}
              <Button onClick={handleCheckout} className="w-full" size="lg">
                Proceed to Checkout
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>

              <p className="text-xs text-gray-500 text-center mt-4">
                Taxes calculated at checkout
              </p>
            </div>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
