'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SortBarProps {
  totalCount: number;
  currentCount: number;
}

export function SortBar({ totalCount, currentCount }: SortBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'rating', label: 'Rating' },
    { value: 'newest', label: 'Newest First' },
  ];

  const currentSort = searchParams.get('sort') || 'relevance';

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'relevance') {
      params.delete('sort');
    } else {
      params.set('sort', value);
    }
    params.delete('page'); // Reset to page 1 when sort changes
    router.push(`?${params.toString()}`);
  };

  const removeFilter = (key: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (key === 'brands' && value) {
      const brands = params.get('brands')?.split(',') || [];
      const newBrands = brands.filter((b) => b !== value);
      if (newBrands.length > 0) {
        params.set('brands', newBrands.join(','));
      } else {
        params.delete('brands');
      }
    } else if (key === 'price') {
      params.delete('minPrice');
      params.delete('maxPrice');
    } else {
      params.delete(key);
    }

    params.delete('page');
    router.push(`?${params.toString()}`);
  };

  const clearAllFilters = () => {
    const params = new URLSearchParams();
    const sort = searchParams.get('sort');
    if (sort) {
      params.set('sort', sort);
    }
    router.push(`?${params.toString()}`);
  };

  // Get active filters
  const activeFilters: Array<{ key: string; label: string; value?: string }> = [];

  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  if (minPrice || maxPrice) {
    activeFilters.push({
      key: 'price',
      label: `₹${minPrice || '0'} - ₹${maxPrice || '50000'}`,
    });
  }

  const brands = searchParams.get('brands');
  if (brands) {
    brands.split(',').forEach((brand) => {
      activeFilters.push({
        key: 'brands',
        label: brand,
        value: brand,
      });
    });
  }

  const rating = searchParams.get('rating');
  if (rating) {
    activeFilters.push({
      key: 'rating',
      label: `${rating}★ & above`,
    });
  }

  const inStock = searchParams.get('inStock');
  if (inStock === 'true') {
    activeFilters.push({
      key: 'inStock',
      label: 'In Stock Only',
    });
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
      {/* Top Row: Count and Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Product Count */}
        <div className="text-sm text-gray-600">
          Showing <span className="font-medium text-gray-900">{currentCount}</span> of{' '}
          <span className="font-medium text-gray-900">{totalCount}</span> products
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">Sort by:</span>
          <select
            value={currentSort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filters */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-600">Active Filters:</span>
          {activeFilters.map((filter, index) => (
            <Badge
              key={`${filter.key}-${filter.value || ''}-${index}`}
              variant="secondary"
              className="flex items-center space-x-1 px-3 py-1"
            >
              <span>{filter.label}</span>
              <button
                onClick={() => removeFilter(filter.key, filter.value)}
                className="ml-1 hover:text-red-600 transition-colors"
                aria-label={`Remove ${filter.label} filter`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-blue-600 hover:text-blue-700"
          >
            Clear All
          </Button>
        </div>
      )}
    </div>
  );
}
