'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/stores/cart';
import { useAuthStore } from '@/stores/auth';
import { toast } from 'sonner';
import { CreditCard, Wallet, Banknote, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaymentStepProps {
  addressId: number;
  onBack: () => void;
  onComplete: () => void;
}

type PaymentMethod = 'online' | 'cod';

export function PaymentStep({ addressId, onBack, onComplete }: PaymentStepProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, total, clearCart } = useCartStore();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('online');
  const [isProcessing, setIsProcessing] = useState(false);

  const codFee = 30;
  const finalTotal = paymentMethod === 'cod' ? total + codFee : total;

  const handlePlaceOrder = async () => {
    setIsProcessing(true);

    try {
      // For MVP: Simulate order placement
      // In production, this would call the API to create order and initiate payment

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Generate mock order number
      const orderNumber = `SCF-2026-${String(Math.floor(Math.random() * 99999)).padStart(5, '0')}`;

      // Clear cart
      clearCart();

      // Show success message
      toast.success('Order placed successfully!', {
        description: `Order #${orderNumber}`,
      });

      // Redirect to order confirmation
      // For MVP, we'll redirect to a simple confirmation page
      router.push(`/order-confirmation?order=${orderNumber}`);
      onComplete();
    } catch (error: any) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order', {
        description: error.message || 'Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Payment Method</h2>
        <p className="text-muted-foreground">
          Choose your preferred payment method
        </p>
      </div>

      {/* Payment Methods */}
      <div className="space-y-3">
        {/* Online Payment */}
        <button
          onClick={() => setPaymentMethod('online')}
          className={cn(
            'w-full text-left p-4 rounded-lg border-2 transition-colors',
            paymentMethod === 'online'
              ? 'border-primary bg-primary/5'
              : 'border-gray-200 hover:border-gray-300'
          )}
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-1">
              <div
                className={cn(
                  'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                  paymentMethod === 'online'
                    ? 'border-primary'
                    : 'border-gray-300'
                )}
              >
                {paymentMethod === 'online' && (
                  <div className="w-3 h-3 rounded-full bg-primary" />
                )}
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <CreditCard className="w-5 h-5 text-primary" />
                <span className="font-semibold">Online Payment</span>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                  Recommended
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                Pay securely using UPI, Cards, Net Banking, or Wallets
              </p>
              <div className="flex gap-2 flex-wrap">
                <span className="text-xs bg-gray-100 px-2 py-1 rounded">UPI</span>
                <span className="text-xs bg-gray-100 px-2 py-1 rounded">Cards</span>
                <span className="text-xs bg-gray-100 px-2 py-1 rounded">Net Banking</span>
                <span className="text-xs bg-gray-100 px-2 py-1 rounded">Wallets</span>
              </div>
            </div>
          </div>
        </button>

        {/* Cash on Delivery */}
        <button
          onClick={() => setPaymentMethod('cod')}
          className={cn(
            'w-full text-left p-4 rounded-lg border-2 transition-colors',
            paymentMethod === 'cod'
              ? 'border-primary bg-primary/5'
              : 'border-gray-200 hover:border-gray-300'
          )}
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-1">
              <div
                className={cn(
                  'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                  paymentMethod === 'cod'
                    ? 'border-primary'
                    : 'border-gray-300'
                )}
              >
                {paymentMethod === 'cod' && (
                  <div className="w-3 h-3 rounded-full bg-primary" />
                )}
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Banknote className="w-5 h-5 text-primary" />
                <span className="font-semibold">Cash on Delivery</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Pay with cash when your order is delivered
              </p>
              <p className="text-sm text-orange-600 mt-1">
                Additional ₹{codFee} COD fee will be charged
              </p>
            </div>
          </div>
        </button>
      </div>

      {/* Order Total */}
      <div className="bg-gray-50 rounded-lg p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Order Total</span>
          <span className="font-medium">₹{total.toLocaleString('en-IN')}</span>
        </div>
        {paymentMethod === 'cod' && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">COD Fee</span>
            <span className="font-medium">₹{codFee.toLocaleString('en-IN')}</span>
          </div>
        )}
        <div className="flex justify-between items-center pt-2 border-t">
          <span className="font-bold">Amount to Pay</span>
          <span className="text-2xl font-bold text-primary">
            ₹{finalTotal.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* MVP Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>MVP Demo Mode:</strong> This is a demonstration checkout. No actual payment will be processed.
          In production, this would integrate with Razorpay for secure payment processing.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={isProcessing}
          className="flex-1"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handlePlaceOrder}
          disabled={isProcessing}
          className="flex-1"
          size="lg"
        >
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Processing...
            </>
          ) : (
            <>
              {paymentMethod === 'online' ? (
                <>
                  <Wallet className="w-5 h-5 mr-2" />
                  Pay ₹{finalTotal.toLocaleString('en-IN')}
                </>
              ) : (
                <>
                  <Banknote className="w-5 h-5 mr-2" />
                  Place Order
                </>
              )}
            </>
          )}
        </Button>
      </div>

      {/* Security Badge */}
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
        <span>Secure checkout powered by Razorpay</span>
      </div>
    </div>
  );
}
