'use client';

import { useState } from 'react';
import { ShoppingCart, Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/stores/cart';
import { toast } from 'sonner';
import type { Product } from '@/types';
import { cn } from '@/lib/utils';

interface AddToCartButtonProps {
  product: Product;
  className?: string;
  disabled?: boolean;
  variant?: 'default' | 'outline';
  showQuantity?: boolean;
}

export function AddToCartButton({
  product,
  className,
  disabled = false,
  variant = 'default',
  showQuantity = true,
}: AddToCartButtonProps) {
  const { items, addItem, updateQuantity, removeItem } = useCartStore();
  const [isAdding, setIsAdding] = useState(false);

  // Check if product is already in cart
  const cartItem = items.find((item) => item.product.id === product.id && !item.variant);
  const quantity = cartItem?.quantity || 0;
  const isInCart = quantity > 0;

  const handleAddToCart = async () => {
    if (disabled) return;

    setIsAdding(true);
    try {
      addItem(product, undefined, 1);

      toast.success('Added to cart', {
        description: `${product.name} has been added to your cart.`,
      });
    } catch (error) {
      toast.error('Failed to add to cart', {
        description: 'Please try again.',
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleIncrement = () => {
    if (disabled || quantity >= product.stock_quantity) {
      toast.error('Cannot add more', {
        description: 'Maximum available quantity reached.',
      });
      return;
    }

    updateQuantity(product.id, null, quantity + 1);
  };

  const handleDecrement = () => {
    if (quantity === 1) {
      removeItem(product.id, undefined);
      toast.success('Removed from cart');
    } else {
      updateQuantity(product.id, null, quantity - 1);
    }
  };

  if (isInCart && showQuantity) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <Button
          variant="outline"
          size="icon"
          onClick={handleDecrement}
          disabled={disabled}
          className="h-10 w-10"
        >
          <Minus className="h-4 w-4" />
        </Button>
        <span className="text-lg font-semibold min-w-[3ch] text-center">{quantity}</span>
        <Button
          variant="outline"
          size="icon"
          onClick={handleIncrement}
          disabled={disabled || quantity >= product.stock_quantity}
          className="h-10 w-10"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <Button
      onClick={handleAddToCart}
      disabled={disabled || isAdding}
      variant={variant}
      className={cn('gap-2', className)}
    >
      <ShoppingCart className="h-5 w-5" />
      {isAdding ? 'Adding...' : 'Add to Cart'}
    </Button>
  );
}
