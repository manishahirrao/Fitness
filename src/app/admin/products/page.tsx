import { Suspense } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { ProductsTable } from '@/components/admin/products-table';
import { Button } from '@/components/ui/button';
import { Plus, Download, Upload } from 'lucide-react';

export const metadata = {
  title: 'Products - Admin Panel',
  description: 'Manage your product catalog',
};

interface SearchParams {
  search?: string;
  category?: string;
  status?: string;
  sort?: string;
  page?: string;
}

async function getProducts(searchParams: SearchParams) {
  const supabase = await createClient();
  
  const page = parseInt(searchParams.page || '1');
  const limit = 50;
  const offset = (page - 1) * limit;

  let query = supabase
    .from('products')
    .select(`
      id,
      sku,
      name,
      slug,
      brand,
      sell_price,
      stock_quantity,
      is_active,
      is_featured,
      is_best_seller,
      is_new_arrival,
      created_at,
      categories (
        name
      )
    `, { count: 'exact' });

  // Search filter
  if (searchParams.search) {
    query = query.or(`name.ilike.%${searchParams.search}%,sku.ilike.%${searchParams.search}%`);
  }

  // Category filter
  if (searchParams.category) {
    query = query.eq('category_id', searchParams.category);
  }

  // Status filter
  if (searchParams.status === 'active') {
    query = query.eq('is_active', true);
  } else if (searchParams.status === 'inactive') {
    query = query.eq('is_active', false);
  }

  // Sorting
  const sortBy = searchParams.sort || 'created_at';
  const sortOrder = sortBy.startsWith('-') ? 'asc' : 'desc';
  const sortField = sortBy.replace('-', '');
  query = query.order(sortField, { ascending: sortOrder === 'asc' });

  // Pagination
  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    console.error('Error fetching products:', error);
    return { products: [], total: 0, page, limit };
  }

  // Transform the data to ensure categories is a single object, not an array
  const transformedProducts = (data || []).map((product: any) => ({
    ...product,
    categories: Array.isArray(product.categories) && product.categories.length > 0
      ? product.categories[0]
      : product.categories || null,
  }));

  return {
    products: transformedProducts,
    total: count || 0,
    page,
    limit,
  };
}

async function getCategories() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('categories')
    .select('id, name')
    .eq('is_active', true)
    .order('name');
  
  return data || [];
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [productsData, categories] = await Promise.all([
    getProducts(searchParams),
    getCategories(),
  ]);

  const totalPages = Math.ceil(productsData.total / productsData.limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600 mt-1">
            Manage your product catalog ({productsData.total} total)
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import CSV
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Link>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Product name or SKU..."
              className="w-full px-3 py-2 border rounded-md"
              defaultValue={searchParams.search}
            />
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              className="w-full px-3 py-2 border rounded-md"
              defaultValue={searchParams.category}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              className="w-full px-3 py-2 border rounded-md"
              defaultValue={searchParams.status}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sort By
            </label>
            <select
              className="w-full px-3 py-2 border rounded-md"
              defaultValue={searchParams.sort}
            >
              <option value="created_at">Newest First</option>
              <option value="-created_at">Oldest First</option>
              <option value="name">Name A-Z</option>
              <option value="-name">Name Z-A</option>
              <option value="sell_price">Price Low-High</option>
              <option value="-sell_price">Price High-Low</option>
              <option value="stock_quantity">Stock Low-High</option>
              <option value="-stock_quantity">Stock High-Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <Suspense fallback={<div>Loading products...</div>}>
        <ProductsTable products={productsData.products} />
      </Suspense>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t pt-4">
          <div className="text-sm text-gray-600">
            Showing {(productsData.page - 1) * productsData.limit + 1} to{' '}
            {Math.min(productsData.page * productsData.limit, productsData.total)} of{' '}
            {productsData.total} products
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={productsData.page === 1}
              asChild
            >
              <Link href={`?page=${productsData.page - 1}`}>Previous</Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={productsData.page === totalPages}
              asChild
            >
              <Link href={`?page=${productsData.page + 1}`}>Next</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
