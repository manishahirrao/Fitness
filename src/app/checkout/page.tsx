'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { CheckoutStepper } from '@/components/checkout/checkout-stepper';
import { AuthStep } from '@/components/checkout/auth-step';
import { AddressStep } from '@/components/checkout/address-step';
import { PaymentStep } from '@/components/checkout/payment-step';
import { OrderSummary } from '@/components/checkout/order-summary';
import { ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';

type CheckoutStep = 'auth' | 'address' | 'payment';

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, itemCount, total } = useCartStore();
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('auth');
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if cart is empty
  useEffect(() => {
    if (itemCount === 0) {
      toast.error('Your cart is empty');
      router.push('/cart');
    }
  }, [itemCount, router]);

  // Auto-advance to address step if user is already logged in
  useEffect(() => {
    if (user && currentStep === 'auth') {
      setCurrentStep('address');
    }
  }, [user, currentStep]);

  const handleAuthComplete = () => {
    setCurrentStep('address');
  };

  const handleAddressComplete = (addressId: number) => {
    setSelectedAddressId(addressId);
    setCurrentStep('payment');
  };

  const handleBackToAddress = () => {
    setCurrentStep('address');
  };

  const handlePaymentComplete = () => {
    // Payment completion will redirect to order confirmation
    // This is handled in the PaymentStep component
  };

  if (itemCount === 0) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto text-center">
          <ShoppingCart className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">
            Add some products to your cart before checking out.
          </p>
          <Button onClick={() => router.push('/')}>Continue Shopping</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Checkout</h1>
          <p className="text-muted-foreground">Complete your purchase in a few simple steps</p>
        </div>

        {/* Stepper */}
        <CheckoutStepper currentStep={currentStep} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {currentStep === 'auth' && (
                <AuthStep onComplete={handleAuthComplete} />
              )}

              {currentStep === 'address' && (
                <AddressStep
                  onComplete={handleAddressComplete}
                  selectedAddressId={selectedAddressId}
                />
              )}

              {currentStep === 'payment' && selectedAddressId && (
                <PaymentStep
                  addressId={selectedAddressId}
                  onBack={handleBackToAddress}
                  onComplete={handlePaymentComplete}
                />
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-4">
              <OrderSummary />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
