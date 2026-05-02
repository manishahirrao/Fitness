import type { Metadata } from 'next';
import { StoreLayout } from '@/components/layout/store-layout';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { FilterSidebar } from '@/components/products/filter-sidebar';
import { SortBar } from '@/components/products/sort-bar';
import { ProductCard } from '@/components/products/product-card';
import { Pagination } from '@/components/products/pagination';
import {
  searchProducts,
  getSearchBrands,
  getSearchPriceRange,
} from '@/lib/data/search';
import { Search as SearchIcon } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Search Products - Stuti Creation Fitness',
  description: 'Search for fitness equipment and accessories',
};

interface SearchPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const search = await searchParams;
  const query = (search.q as string) || '';

  if (!query) {
    return (
      <StoreLayout>
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <SearchIcon className="w-12 h-12 text-gray-400" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Search for Products
            </h1>
            <p className="text-gray-600">
              Use the search bar above to find fitness equipment
            </p>
          </div>
        </div>
      </StoreLayout>
    );
  }

  // Parse filters from search params
  const filters = {
    minPrice: search.minPrice ? parseInt(search.minPrice as string) : undefined,
    maxPrice: search.maxPrice ? parseInt(search.maxPrice as string) : undefined,
    brands: search.brands ? (search.brands as string).split(',') : undefined,
    rating: search.rating ? parseInt(search.rating as string) : undefined,
    inStock: search.inStock === 'true',
    sort: (search.sort as string) || 'relevance',
    page: search.page ? parseInt(search.page as string) : 1,
  };

  // Fetch search results
  const { products, totalCount, totalPages } = await searchProducts(query, filters);

  // Fetch filter options
  const [brands, priceRange] = await Promise.all([
    getSearchBrands(query),
    getSearchPriceRange(query),
  ]);

  return (
    <StoreLayout>
      <div className="container mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <Breadcrumb items={[{ label: 'Search Results' }]} />

        {/* Search Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Search Results for "{query}"
          </h1>
          <p className="text-gray-600">
            {totalCount} {totalCount === 1 ? 'product' : 'products'} found
          </p>
        </div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filter Sidebar - Desktop */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <FilterSidebar
              brands={brands}
              minPrice={priceRange.min}
              maxPrice={priceRange.max}
            />
          </aside>

          {/* Products Section */}
          <div className="flex-1">
            {/* Mobile Filter Button */}
            <div className="lg:hidden mb-4">
              <FilterSidebar
                brands={brands}
                minPrice={priceRange.min}
                maxPrice={priceRange.max}
                isMobile
              />
            </div>

            {/* Sort Bar */}
            <SortBar totalCount={totalCount} currentCount={products.length} />

            {/* Products Grid */}
            {products.length > 0 ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-6">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                <Pagination currentPage={filters.page} totalPages={totalPages} />
              </>
            ) : (
              /* Empty State */
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <SearchIcon className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No results for "{query}"
                </h3>
                <p className="text-gray-600 mb-6">
                  Try different keywords or browse our categories
                </p>
                <a
                  href="/"
                  className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Browse All Products
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
