import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Star, Heart, ShoppingCart, Truck, Shield, RotateCcw, Package } from 'lucide-react';
import { getProductBySlug, getAllProductSlugs, getSimilarProducts } from '@/lib/data/products';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ProductRow } from '@/components/products/product-row';
import { AddToCartButton } from '@/components/products/add-to-cart-button';
import { WishlistButton } from '@/components/products/wishlist-button';
import { Breadcrumb } from '@/components/ui/breadcrumb';

interface ProductPageProps {
  params: {
    slug: string;
  };
}

// Force dynamic rendering for pages using cookies
export const dynamic = 'force-dynamic';

// ISR: Revalidate every 30 seconds
export const revalidate = 30;

// Generate static params for all products
export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

// Generate metadata for SEO
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);

  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  const primaryImage = product.images.find((img) => img.is_primary) || product.images[0];
  const discountPercent = Math.round(((product.mrp - product.sell_price) / product.mrp) * 100);

  return {
    title: product.meta_title || `${product.name} | Stuti Creation Fitness`,
    description:
      product.meta_description ||
      product.short_description ||
      `Buy ${product.name} at ₹${product.sell_price}. ${discountPercent}% off. Free delivery above ₹499.`,
    openGraph: {
      title: product.name,
      description: product.short_description || undefined,
      images: primaryImage ? [primaryImage.image_url] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await getProductBySlug(params.slug);

  if (!product) {
    notFound();
  }

  // Fetch similar products
  const similarProducts = await getSimilarProducts(product.id, product.category_id, 8);

  const primaryImage = product.images.find((img) => img.is_primary) || product.images[0];
  const discountPercent = Math.round(((product.mrp - product.sell_price) / product.mrp) * 100);
  const isInStock = product.stock_quantity > 0;

  // JSON-LD structured data
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images.map((img) => img.image_url),
    description: product.short_description || product.description,
    sku: product.sku,
    brand: {
      '@type': 'Brand',
      name: product.brand,
    },
    offers: {
      '@type': 'Offer',
      url: `https://stuticreationfitness.in/product/${product.slug}`,
      priceCurrency: 'INR',
      price: product.sell_price,
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      availability: isInStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    aggregateRating: product.rating_count > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: product.rating_avg,
      reviewCount: product.rating_count,
    } : undefined,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://stuticreationfitness.in',
      },
      product.category && {
        '@type': 'ListItem',
        position: 2,
        name: product.category.name,
        item: `https://stuticreationfitness.in/category/${product.category.slug}`,
      },
      {
        '@type': 'ListItem',
        position: product.category ? 3 : 2,
        name: product.name,
        item: `https://stuticreationfitness.in/product/${product.slug}`,
      },
    ].filter(Boolean),
  };

  return (
    <>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="container mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            product.category && {
              label: product.category.name,
              href: `/category/${product.category.slug}`,
            },
            {
              label: product.name,
            },
          ].filter(Boolean) as Array<{ label: string; href?: string }>}
        />

        {/* Product Detail Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Left: Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
              {primaryImage ? (
                <Image
                  src={primaryImage.image_url}
                  alt={primaryImage.alt_text || product.name}
                  fill
                  className="object-contain"
                  priority
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <Package className="w-24 h-24" />
                </div>
              )}
              {!isInStock && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Badge variant="destructive" className="text-lg px-4 py-2">
                    Out of Stock
                  </Badge>
                </div>
              )}
            </div>

            {/* Thumbnail Strip */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.slice(0, 4).map((image) => (
                  <div
                    key={image.id}
                    className="relative aspect-square bg-gray-100 rounded-md overflow-hidden border-2 border-transparent hover:border-primary cursor-pointer"
                  >
                    <Image
                      src={image.image_url}
                      alt={image.alt_text || product.name}
                      fill
                      className="object-contain"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Info */}
          <div className="space-y-6">
            {/* Brand & Name */}
            <div>
              <p className="text-sm text-muted-foreground mb-1">{product.brand}</p>
              <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
              {product.short_description && (
                <p className="text-muted-foreground">{product.short_description}</p>
              )}
            </div>

            {/* Rating */}
            {product.rating_count > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">{product.rating_avg.toFixed(1)}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  ({product.rating_count} {product.rating_count === 1 ? 'rating' : 'ratings'})
                </span>
              </div>
            )}

            <Separator />

            {/* Price Block */}
            <div className="space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold">₹{product.sell_price.toLocaleString('en-IN')}</span>
                {discountPercent > 0 && (
                  <>
                    <span className="text-xl text-muted-foreground line-through">
                      ₹{product.mrp.toLocaleString('en-IN')}
                    </span>
                    <Badge variant="destructive" className="text-sm">
                      {discountPercent}% OFF
                    </Badge>
                  </>
                )}
              </div>
              <p className="text-sm text-muted-foreground">Inclusive of all taxes</p>
            </div>

            <Separator />

            {/* Stock Status */}
            <div>
              {isInStock ? (
                <p className="text-green-600 font-medium">In Stock ({product.stock_quantity} available)</p>
              ) : (
                <p className="text-red-600 font-medium">Out of Stock</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <AddToCartButton
                product={product}
                className="flex-1"
                disabled={!isInStock}
              />
              <WishlistButton productId={product.id} />
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Free Delivery</p>
                  <p className="text-xs text-muted-foreground">On orders above ₹499</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <RotateCcw className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Easy Returns</p>
                  <p className="text-xs text-muted-foreground">7-day return policy</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Genuine Products</p>
                  <p className="text-xs text-muted-foreground">100% authentic</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Secure Packaging</p>
                  <p className="text-xs text-muted-foreground">Safe delivery</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mb-12">
          <div className="border rounded-lg">
            {/* Description */}
            {product.description && (
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-4">Description</h2>
                <div
                  className="prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </div>
            )}

            {/* Specifications */}
            {product.specifications.length > 0 && (
              <>
                <Separator />
                <div className="p-6">
                  <h2 className="text-2xl font-bold mb-4">Specifications</h2>
                  <div className="grid gap-2">
                    {product.specifications.map((spec, index) => (
                      <div
                        key={spec.id}
                        className={`grid grid-cols-2 gap-4 py-3 px-4 rounded ${
                          index % 2 === 0 ? 'bg-gray-50' : ''
                        }`}
                      >
                        <span className="font-medium">{spec.spec_key}</span>
                        <span className="text-muted-foreground">{spec.spec_value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Product Info */}
            <Separator />
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">Product Information</h2>
              <div className="grid gap-2">
                <div className="grid grid-cols-2 gap-4 py-3 px-4 rounded bg-gray-50">
                  <span className="font-medium">SKU</span>
                  <span className="text-muted-foreground">{product.sku}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 py-3 px-4 rounded">
                  <span className="font-medium">Brand</span>
                  <span className="text-muted-foreground">{product.brand}</span>
                </div>
                {product.weight_grams && (
                  <div className="grid grid-cols-2 gap-4 py-3 px-4 rounded bg-gray-50">
                    <span className="font-medium">Weight</span>
                    <span className="text-muted-foreground">{product.weight_grams}g</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <ProductRow
            title="Similar Products"
            products={similarProducts}
            viewAllLink={product.category ? `/category/${product.category.slug}` : undefined}
          />
        )}
      </div>
    </>
  );
}
