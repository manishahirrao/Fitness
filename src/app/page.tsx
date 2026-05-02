import { StoreLayout } from '@/components/layout/store-layout';
import { HeroBanner } from '@/components/home/hero-banner';
import { CategoryGrid } from '@/components/home/category-grid';
import { FeatureHighlights } from '@/components/home/feature-highlights';
import { ProductRow } from '@/components/products/product-row';
import { getHomepageData } from '@/lib/data/homepage';
import type { Metadata } from 'next';

// Force dynamic rendering for pages using cookies
export const dynamic = 'force-dynamic';

// ISR: Revalidate every 60 seconds
export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Stuti Creation Fitness - Premium Fitness Equipment Store',
  description:
    'Shop premium fitness equipment for your home gym. Dumbbells, yoga mats, resistance bands, and more. Free delivery above ₹499. Easy returns. 100% genuine products.',
  keywords: [
    'fitness equipment',
    'home gym',
    'dumbbells',
    'yoga mats',
    'resistance bands',
    'fitness accessories',
    'workout equipment',
    'gym equipment online',
  ],
  openGraph: {
    title: 'Stuti Creation Fitness - Premium Fitness Equipment Store',
    description:
      'Shop premium fitness equipment for your home gym. Free delivery above ₹499.',
    type: 'website',
    locale: 'en_IN',
    url: 'https://stuticreationfitness.in',
    siteName: 'Stuti Creation Fitness',
  },
};

export default async function Home() {
  // Fetch all homepage data in parallel
  const { banners, categories, featuredProducts, bestSellerProducts, newArrivalProducts } =
    await getHomepageData();

  return (
    <StoreLayout>
      {/* Hero Banner Carousel */}
      {banners.length > 0 && <HeroBanner banners={banners} />}

      <div className="container mx-auto px-4">
        {/* Feature Highlights */}
        <div className="my-8">
          <FeatureHighlights />
        </div>

        {/* Category Grid */}
        {categories.length > 0 && <CategoryGrid categories={categories} />}

        {/* Featured Products */}
        {featuredProducts.length > 0 && (
          <ProductRow
            title="Featured Products"
            products={featuredProducts}
            viewAllLink="/products?filter=featured"
          />
        )}

        {/* Best Sellers */}
        {bestSellerProducts.length > 0 && (
          <ProductRow
            title="Best Sellers"
            products={bestSellerProducts}
            viewAllLink="/products?filter=best-sellers"
          />
        )}

        {/* New Arrivals */}
        {newArrivalProducts.length > 0 && (
          <ProductRow
            title="New Arrivals"
            products={newArrivalProducts}
            viewAllLink="/products?filter=new-arrivals"
          />
        )}

        {/* Empty State - Show if no data */}
        {banners.length === 0 &&
          categories.length === 0 &&
          featuredProducts.length === 0 &&
          bestSellerProducts.length === 0 &&
          newArrivalProducts.length === 0 && (
            <div className="text-center py-16">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome to Stuti Creation Fitness
              </h2>
              <p className="text-gray-600 mb-8">
                We're setting up our store. Check back soon for amazing fitness equipment!
              </p>
            </div>
          )}
      </div>

      {/* Organization JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Stuti Creation Fitness',
            url: 'https://stuticreationfitness.in',
            logo: 'https://stuticreationfitness.in/logo.png',
            description:
              'Premium fitness equipment store offering dumbbells, yoga mats, resistance bands, and more.',
            contactPoint: {
              '@type': 'ContactPoint',
              telephone: '+91-98765-43210',
              contactType: 'Customer Service',
              areaServed: 'IN',
              availableLanguage: ['English', 'Hindi'],
            },
            sameAs: [
              'https://facebook.com/stuticreationfitness',
              'https://instagram.com/stuticreationfitness',
              'https://youtube.com/@stuticreationfitness',
            ],
          }),
        }}
      />
    </StoreLayout>
  );
}
