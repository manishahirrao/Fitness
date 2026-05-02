'use client';

import Image from 'next/image';
import { useCartStore } from '@/stores/cart';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Package } from 'lucide-react';

export function OrderSummary() {
  const { items, itemCount, subtotal, discountAmount, shippingAmount, total, coupon } =
    useCartStore();

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 space-y-4">
      <h3 className="text-lg font-bold">Order Summary</h3>

      <Separator />

      {/* Cart Items */}
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {items.map((item) => (
          <div key={`${item.product.id}-${item.variant?.id || 'no-variant'}`} className="flex gap-3">
            <div className="relative w-16 h-16 bg-gray-100 rounded flex-shrink-0">
              {item.product.image_url ? (
                <Image
                  src={item.product.image_url}
                  alt={item.product.name}
                  fill
                  className="object-contain"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <Package className="w-6 h-6 text-gray-400" />
                </div>
              )}
              <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                {item.quantity}
              </Badge>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium line-clamp-2">{item.product.name}</p>
              {item.variant && (
                <p className="text-xs text-muted-foreground">
                  {item.variant.variant_type}: {item.variant.variant_value}
                </p>
              )}
              <p className="text-sm font-semibold mt-1">
                ₹{((item.product.sell_price + (item.variant?.price_modifier || 0)) * item.quantity).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        ))}
      </div>

      <Separator />

      {/* Price Breakdown */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal ({itemCount} items)</span>
          <span className="font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
        </div>

        {discountAmount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-green-600">
              Discount {coupon && `(${coupon.code})`}
            </span>
            <span className="text-green-600 font-medium">
              -₹{discountAmount.toLocaleString('en-IN')}
            </span>
          </div>
        )}

        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Shipping</span>
          <span className="font-medium">
            {shippingAmount === 0 ? (
              <span className="text-green-600">FREE</span>
            ) : (
              `₹${shippingAmount.toLocaleString('en-IN')}`
            )}
          </span>
        </div>

        {shippingAmount > 0 && (
          <p className="text-xs text-muted-foreground">
            Add ₹{(499 - subtotal).toLocaleString('en-IN')} more for free shipping
          </p>
        )}
      </div>

      <Separator />

      {/* Total */}
      <div className="flex justify-between items-center">
        <span className="text-lg font-bold">Total</span>
        <span className="text-2xl font-bold text-primary">
          ₹{total.toLocaleString('en-IN')}
        </span>
      </div>

      <p className="text-xs text-muted-foreground">
        Inclusive of all taxes
      </p>
    </div>
  );
}
