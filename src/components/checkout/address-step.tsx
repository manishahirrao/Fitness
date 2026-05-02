'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth';
import { toast } from 'sonner';
import { MapPin, Plus, Check } from 'lucide-react';
import type { Address } from '@/types';
import { cn } from '@/lib/utils';

interface AddressStepProps {
  onComplete: (addressId: number) => void;
  selectedAddressId: number | null;
}

export function AddressStep({ onComplete, selectedAddressId }: AddressStepProps) {
  const { user } = useAuthStore();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(selectedAddressId);

  // Form state
  const [formData, setFormData] = useState({
    label: 'Home',
    full_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
    is_default: false,
  });

  // Fetch saved addresses for logged-in users
  useEffect(() => {
    if (user) {
      fetchAddresses();
    } else {
      setIsLoading(false);
      setShowAddForm(true);
    }
  }, [user]);

  const fetchAddresses = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user!.id)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;

      setAddresses(data || []);

      // Auto-select default address
      const defaultAddress = data?.find((addr) => addr.is_default);
      if (defaultAddress && !selectedId) {
        setSelectedId(defaultAddress.id);
      }
    } catch (error: any) {
      console.error('Error fetching addresses:', error);
      toast.error('Failed to load addresses');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const supabase = createClient();

      if (user) {
        // Save to database for logged-in users
        const { data, error } = await supabase
          .from('addresses')
          .insert({
            user_id: user.id,
            ...formData,
          })
          .select()
          .single();

        if (error) throw error;

        toast.success('Address saved successfully');
        setAddresses((prev) => [data, ...prev]);
        setSelectedId(data.id);
        setShowAddForm(false);
        
        // Reset form
        setFormData({
          label: 'Home',
          full_name: '',
          phone: '',
          address_line1: '',
          address_line2: '',
          city: '',
          state: '',
          pincode: '',
          is_default: false,
        });
      } else {
        // For guest users, store in localStorage
        const guestAddress = {
          id: Date.now(), // Temporary ID
          ...formData,
        };
        localStorage.setItem('guest_address', JSON.stringify(guestAddress));
        setSelectedId(guestAddress.id);
        toast.success('Address saved');
      }
    } catch (error: any) {
      console.error('Error saving address:', error);
      toast.error('Failed to save address', {
        description: error.message,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleContinue = () => {
    if (!selectedId) {
      toast.error('Please select or add a delivery address');
      return;
    }

    onComplete(selectedId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Delivery Address</h2>
        <p className="text-muted-foreground">
          {user
            ? 'Select a saved address or add a new one'
            : 'Enter your delivery address'}
        </p>
      </div>

      {/* Saved Addresses */}
      {user && addresses.length > 0 && !showAddForm && (
        <div className="space-y-3">
          {addresses.map((address) => (
            <button
              key={address.id}
              onClick={() => setSelectedId(address.id)}
              className={cn(
                'w-full text-left p-4 rounded-lg border-2 transition-colors',
                selectedId === address.id
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-200 hover:border-gray-300'
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span className="font-semibold">{address.label}</span>
                    {address.is_default && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium">{address.full_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {address.address_line1}
                    {address.address_line2 && `, ${address.address_line2}`}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {address.city}, {address.state} - {address.pincode}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Phone: {address.phone}
                  </p>
                </div>
                {selectedId === address.id && (
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Add New Address Button */}
      {user && !showAddForm && (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add New Address
        </Button>
      )}

      {/* Add Address Form */}
      {(showAddForm || !user || addresses.length === 0) && (
        <form onSubmit={handleSaveAddress} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Label</label>
              <select
                name="label"
                value={formData.label}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, label: e.target.value }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="Home">Home</option>
                <option value="Work">Work</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleInputChange}
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <Input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="9876543210"
                pattern="[0-9]{10}"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Pincode <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleInputChange}
                placeholder="400001"
                pattern="[0-9]{6}"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Address Line 1 <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              name="address_line1"
              value={formData.address_line1}
              onChange={handleInputChange}
              placeholder="House No., Building Name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Address Line 2
            </label>
            <Input
              type="text"
              name="address_line2"
              value={formData.address_line2}
              onChange={handleInputChange}
              placeholder="Road Name, Area, Colony"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                City <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                placeholder="Mumbai"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                State <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                placeholder="Maharashtra"
                required
              />
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_default"
                name="is_default"
                checked={formData.is_default}
                onChange={handleInputChange}
                className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
              />
              <label htmlFor="is_default" className="text-sm">
                Set as default address
              </label>
            </div>
          )}

          <div className="flex gap-3">
            {user && addresses.length > 0 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAddForm(false)}
                className="flex-1"
              >
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={isSaving} className="flex-1">
              {isSaving ? 'Saving...' : 'Save Address'}
            </Button>
          </div>
        </form>
      )}

      {/* Continue Button */}
      {selectedId && !showAddForm && (
        <Button onClick={handleContinue} className="w-full" size="lg">
          Continue to Payment
        </Button>
      )}
    </div>
  );
}
