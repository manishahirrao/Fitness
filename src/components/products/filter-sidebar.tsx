'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { X, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

interface FilterSidebarProps {
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  isMobile?: boolean;
}

export function FilterSidebar({
  brands = [],
  minPrice = 0,
  maxPrice = 50000,
  isMobile = false,
}: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  // Filter state
  const [priceRange, setPriceRange] = useState<[number, number]>([minPrice, maxPrice]);
  const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set());
  const [selectedRating, setSelectedRating] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Initialize from URL params
  useEffect(() => {
    const minPriceParam = searchParams.get('minPrice');
    const maxPriceParam = searchParams.get('maxPrice');
    const brandsParam = searchParams.get('brands');
    const ratingParam = searchParams.get('rating');
    const inStockParam = searchParams.get('inStock');

    if (minPriceParam || maxPriceParam) {
      setPriceRange([
        minPriceParam ? parseInt(minPriceParam) : minPrice,
        maxPriceParam ? parseInt(maxPriceParam) : maxPrice,
      ]);
    }

    if (brandsParam) {
      setSelectedBrands(new Set(brandsParam.split(',')));
    }

    if (ratingParam) {
      setSelectedRating(ratingParam);
    }

    if (inStockParam === 'true') {
      setInStockOnly(true);
    }
  }, [searchParams, minPrice, maxPrice]);

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());

    // Price range
    if (priceRange[0] !== minPrice) {
      params.set('minPrice', priceRange[0].toString());
    } else {
      params.delete('minPrice');
    }

    if (priceRange[1] !== maxPrice) {
      params.set('maxPrice', priceRange[1].toString());
    } else {
      params.delete('maxPrice');
    }

    // Brands
    if (selectedBrands.size > 0) {
      params.set('brands', Array.from(selectedBrands).join(','));
    } else {
      params.delete('brands');
    }

    // Rating
    if (selectedRating) {
      params.set('rating', selectedRating);
    } else {
      params.delete('rating');
    }

    // In stock
    if (inStockOnly) {
      params.set('inStock', 'true');
    } else {
      params.delete('inStock');
    }

    // Reset to page 1 when filters change
    params.delete('page');

    router.push(`?${params.toString()}`);
    if (isMobile) {
      setOpen(false);
    }
  };

  const clearAllFilters = () => {
    setPriceRange([minPrice, maxPrice]);
    setSelectedBrands(new Set());
    setSelectedRating('');
    setInStockOnly(false);

    const params = new URLSearchParams(searchParams.toString());
    params.delete('minPrice');
    params.delete('maxPrice');
    params.delete('brands');
    params.delete('rating');
    params.delete('inStock');
    params.delete('page');

    router.push(`?${params.toString()}`);
    if (isMobile) {
      setOpen(false);
    }
  };

  const toggleBrand = (brand: string) => {
    const newBrands = new Set(selectedBrands);
    if (newBrands.has(brand)) {
      newBrands.delete(brand);
    } else {
      newBrands.add(brand);
    }
    setSelectedBrands(newBrands);
  };

  const hasActiveFilters =
    priceRange[0] !== minPrice ||
    priceRange[1] !== maxPrice ||
    selectedBrands.size > 0 ||
    selectedRating !== '' ||
    inStockOnly;

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Filters</h3>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearAllFilters}>
            Clear All
          </Button>
        )}
      </div>

      <Separator />

      {/* Price Range */}
      <div className="space-y-4">
        <h4 className="font-medium">Price Range</h4>
        <div className="px-2">
          <Slider
            value={priceRange}
            onValueChange={(value) => setPriceRange(value as [number, number])}
            min={minPrice}
            max={maxPrice}
            step={100}
            className="w-full"
          />
          <div className="flex items-center justify-between mt-2 text-sm text-gray-600">
            <span>₹{priceRange[0].toLocaleString('en-IN')}</span>
            <span>₹{priceRange[1].toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Brands */}
      {brands.length > 0 && (
        <>
          <div className="space-y-3">
            <h4 className="font-medium">Brand</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {brands.map((brand) => (
                <label
                  key={brand}
                  className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
                >
                  <input
                    type="checkbox"
                    checked={selectedBrands.has(brand)}
                    onChange={() => toggleBrand(brand)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm">{brand}</span>
                </label>
              ))}
            </div>
          </div>
          <Separator />
        </>
      )}

      {/* Rating */}
      <div className="space-y-3">
        <h4 className="font-medium">Rating</h4>
        <div className="space-y-2">
          {['4', '3', '2', '1'].map((rating) => (
            <label
              key={rating}
              className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
            >
              <input
                type="radio"
                name="rating"
                checked={selectedRating === rating}
                onChange={() => setSelectedRating(rating)}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm">{rating}★ & above</span>
            </label>
          ))}
        </div>
      </div>

      <Separator />

      {/* In Stock Only */}
      <div className="space-y-3">
        <label className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-2 rounded">
          <span className="font-medium">In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
          />
        </label>
      </div>

      {/* Apply Button */}
      <Button onClick={applyFilters} className="w-full">
        Apply Filters
      </Button>
    </div>
  );

  // Mobile: Sheet
  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className="w-full">
            <SlidersHorizontal className="h-4 w-4 mr-2" />
            Filters
            {hasActiveFilters && (
              <span className="ml-2 bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
                Active
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="h-[90vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Filter Products</SheetTitle>
            <SheetDescription>
              Refine your search with filters below
            </SheetDescription>
          </SheetHeader>
          <div className="mt-6">
            <FilterContent />
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Desktop: Sticky Sidebar
  return (
    <div className="sticky top-24 bg-white rounded-lg border border-gray-200 p-6">
      <FilterContent />
    </div>
  );
}
