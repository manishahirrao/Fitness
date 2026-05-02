import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { StoreLayout } from '@/components/layout/store-layout';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { FilterSidebar } from '@/components/products/filter-sidebar';
import { SortBar } from '@/components/products/sort-bar';
import { ProductCard } from '@/components/products/product-card';
import { Pagination } from '@/components/products/pagination';
import {
  getCategoryBySlug,
  getAllCategorySlugs,
  getCategoryProducts,
  getCategoryBrands,
  getCategoryPriceRange,
} from '@/lib/data/categories';

// Force dynamic rendering for pages using cookies
export const dynamic = 'force-dynamic';

// ISR: Revalidate every 60 seconds
export const revalidate = 60;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateStaticParams() {
  const slugs = await getAllCategorySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    return {
      title: 'Category Not Found',
    };
  }

  return {
    title: category.meta_title || `${category.name} - Stuti Creation Fitness`,
    description:
      category.meta_description ||
      category.description ||
      `Shop ${category.name} at Stuti Creation Fitness. Premium fitness equipment with free delivery above ₹499.`,
    openGraph: {
      title: category.meta_title || category.name,
      description: category.meta_description || category.description || '',
      type: 'website',
    },
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const search = await searchParams;

  // Fetch category
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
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

  // Fetch products with filters
  const { products, totalCount, totalPages } = await getCategoryProducts(
    category.id,
    filters
  );

  // Fetch filter options
  const [brands, priceRange] = await Promise.all([
    getCategoryBrands(category.id),
    getCategoryPriceRange(category.id),
  ]);

  return (
    <StoreLayout>
      <div className="container mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <Breadcrumb items={[{ label: category.name }]} />

        {/* Category Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{category.name}</h1>
          {category.description && (
            <p className="text-gray-600">{category.description}</p>
          )}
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
                  <svg
                    className="w-12 h-12 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No products found
                </h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your filters or browse other categories
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BreadcrumbList JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: 'https://stuticreationfitness.in',
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: category.name,
                item: `https://stuticreationfitness.in/category/${category.slug}`,
              },
            ],
          }),
        }}
      />
    </StoreLayout>
  );
}
