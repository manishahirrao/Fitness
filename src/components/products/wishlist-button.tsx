'use client';

import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWishlistStore } from '@/stores/wishlist';
import { useAuthStore } from '@/stores/auth';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface WishlistButtonProps {
  productId: number;
  className?: string;
  size?: 'default' | 'sm' | 'lg' | 'icon';
  variant?: 'default' | 'outline' | 'ghost';
  showLabel?: boolean;
}

export function WishlistButton({
  productId,
  className,
  size = 'icon',
  variant = 'outline',
  showLabel = false,
}: WishlistButtonProps) {
  const { items, toggle } = useWishlistStore();
  const { user } = useAuthStore();
  const isWishlisted = items.has(productId);

  const handleToggle = () => {
    if (!user) {
      toast.error('Login required', {
        description: 'Please login to add items to your wishlist.',
        action: {
          label: 'Login',
          onClick: () => {
            window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
          },
        },
      });
      return;
    }

    toggle(productId);

    if (isWishlisted) {
      toast.success('Removed from wishlist');
    } else {
      toast.success('Added to wishlist');
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleToggle}
      className={cn(
        'transition-colors',
        isWishlisted && 'text-red-500 hover:text-red-600',
        className
      )}
      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart
        className={cn('h-5 w-5', isWishlisted && 'fill-current')}
      />
      {showLabel && (
        <span className="ml-2">
          {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
        </span>
      )}
    </Button>
  );
}
