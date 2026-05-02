'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface Category {
  id: number;
  name: string;
  parent_id: number | null;
}

interface ProductFormProps {
  categories: Category[];
  product?: any;
}

type TabType = 'basic' | 'pricing' | 'images' | 'description' | 'specs' | 'seo';

export function ProductForm({ categories, product }: ProductFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('basic');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    // Basic Info
    name: product?.name || '',
    sku: product?.sku || '',
    brand: product?.brand || '',
    category_id: product?.category_id || '',
    tags: product?.tags?.join(', ') || '',
    short_description: product?.short_description || '',
    slug: product?.slug || '',
    is_active: product?.is_active ?? true,
    is_featured: product?.is_featured ?? false,
    is_best_seller: product?.is_best_seller ?? false,
    is_new_arrival: product?.is_new_arrival ?? false,
    
    // Pricing & Inventory
    mrp: product?.mrp || '',
    sell_price: product?.sell_price || '',
    cost_price: product?.cost_price || '',
    gst_percent: product?.gst_percent || '18',
    stock_quantity: product?.stock_quantity || '',
    low_stock_threshold: product?.low_stock_threshold || '10',
    weight_grams: product?.weight_grams || '',
    hsn_code: product?.hsn_code || '',
    
    // Description
    description: product?.description || '',
    
    // SEO
    meta_title: product?.meta_title || '',
    meta_description: product?.meta_description || '',
  });

  const tabs = [
    { id: 'basic', label: 'Basic Info' },
    { id: 'pricing', label: 'Pricing & Inventory' },
    { id: 'images', label: 'Images' },
    { id: 'description', label: 'Description' },
    { id: 'specs', label: 'Specifications' },
    { id: 'seo', label: 'SEO' },
  ];

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    
    // Auto-generate slug from name
    if (field === 'name' && !product) {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      setFormData((prev) => ({ ...prev, slug }));
    }
    
    // Auto-generate SKU from name
    if (field === 'name' && !product && !formData.sku) {
      const sku = value
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '')
        .substring(0, 10);
      setFormData((prev) => ({ ...prev, sku }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate required fields
      if (!formData.name || !formData.sku || !formData.category_id) {
        toast.error('Please fill in all required fields');
        setLoading(false);
        return;
      }

      if (!formData.sell_price || !formData.mrp) {
        toast.error('Please enter pricing information');
        setLoading(false);
        return;
      }

      if (parseFloat(formData.sell_price) > parseFloat(formData.mrp)) {
        toast.error('Sell price cannot be greater than MRP');
        setLoading(false);
        return;
      }

      // Prepare data
      const productData = {
        ...formData,
        tags: formData.tags ? formData.tags.split(',').map((t: string) => t.trim()) : [],
        mrp: parseFloat(formData.mrp),
        sell_price: parseFloat(formData.sell_price),
        cost_price: formData.cost_price ? parseFloat(formData.cost_price) : null,
        gst_percent: parseFloat(formData.gst_percent),
        stock_quantity: parseInt(formData.stock_quantity) || 0,
        low_stock_threshold: parseInt(formData.low_stock_threshold) || 10,
        weight_grams: formData.weight_grams ? parseInt(formData.weight_grams) : null,
        category_id: parseInt(formData.category_id),
      };

      const url = product
        ? `/api/admin/products/${product.id}`
        : '/api/admin/products';
      
      const method = product ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to save product');
      }

      const result = await response.json();
      
      toast.success(product ? 'Product updated successfully' : 'Product created successfully');
      router.push('/admin/products');
      router.refresh();
    } catch (error: any) {
      console.error('Error saving product:', error);
      toast.error(error.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const discountPercent = formData.mrp && formData.sell_price
    ? Math.round(((parseFloat(formData.mrp) - parseFloat(formData.sell_price)) / parseFloat(formData.mrp)) * 100)
    : 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Tabs */}
      <div className="border-b">
        <div className="flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`pb-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Basic Info Tab */}
      {activeTab === 'basic' && (
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="e.g., Adjustable Dumbbell Set"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SKU <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.sku}
                  onChange={(e) => handleChange('sku', e.target.value)}
                  placeholder="e.g., DUMB-ADJ-001"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Brand <span className="text-red-500">*</span>
                </label>
                <Input
                  value={formData.brand}
                  onChange={(e) => handleChange('brand', e.target.value)}
                  placeholder="e.g., PowerFit"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.category_id}
                  onChange={(e) => handleChange('category_id', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tags (comma-separated)
              </label>
              <Input
                value={formData.tags}
                onChange={(e) => handleChange('tags', e.target.value)}
                placeholder="e.g., dumbbells, adjustable, home gym"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Short Description
              </label>
              <textarea
                value={formData.short_description}
                onChange={(e) => handleChange('short_description', e.target.value)}
                placeholder="Brief product description (160 characters max)"
                className="w-full px-3 py-2 border rounded-md"
                rows={3}
                maxLength={160}
              />
              <p className="text-sm text-gray-500 mt-1">
                {formData.short_description.length}/160 characters
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                URL Slug
              </label>
              <Input
                value={formData.slug}
                onChange={(e) => handleChange('slug', e.target.value)}
                placeholder="auto-generated-from-name"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Product Flags
              </label>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => handleChange('is_active', e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">Active</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => handleChange('is_featured', e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">Featured</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.is_best_seller}
                    onChange={(e) => handleChange('is_best_seller', e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">Best Seller</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.is_new_arrival}
                    onChange={(e) => handleChange('is_new_arrival', e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">New Arrival</span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pricing & Inventory Tab */}
      {activeTab === 'pricing' && (
        <Card>
          <CardHeader>
            <CardTitle>Pricing & Inventory</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  MRP (₹) <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.mrp}
                  onChange={(e) => handleChange('mrp', e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sell Price (₹) <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.sell_price}
                  onChange={(e) => handleChange('sell_price', e.target.value)}
                  placeholder="0.00"
                  required
                />
                {discountPercent > 0 && (
                  <p className="text-sm text-green-600 mt-1">
                    {discountPercent}% discount
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cost Price (₹)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.cost_price}
                  onChange={(e) => handleChange('cost_price', e.target.value)}
                  placeholder="0.00"
                />
                <p className="text-xs text-gray-500 mt-1">Not visible to customers</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  GST % <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.gst_percent}
                  onChange={(e) => handleChange('gst_percent', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                >
                  <option value="0">0%</option>
                  <option value="5">5%</option>
                  <option value="12">12%</option>
                  <option value="18">18%</option>
                  <option value="28">28%</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  HSN Code
                </label>
                <Input
                  value={formData.hsn_code}
                  onChange={(e) => handleChange('hsn_code', e.target.value)}
                  placeholder="e.g., 95069990"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stock Quantity <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  value={formData.stock_quantity}
                  onChange={(e) => handleChange('stock_quantity', e.target.value)}
                  placeholder="0"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Low Stock Threshold
                </label>
                <Input
                  type="number"
                  value={formData.low_stock_threshold}
                  onChange={(e) => handleChange('low_stock_threshold', e.target.value)}
                  placeholder="10"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Weight (grams)
                </label>
                <Input
                  type="number"
                  value={formData.weight_grams}
                  onChange={(e) => handleChange('weight_grams', e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Images Tab */}
      {activeTab === 'images' && (
        <Card>
          <CardHeader>
            <CardTitle>Product Images</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
              <p className="text-gray-500 mb-2">Image upload coming soon</p>
              <p className="text-sm text-gray-400">
                Drag and drop images or click to browse
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Description Tab */}
      {activeTab === 'description' && (
        <Card>
          <CardHeader>
            <CardTitle>Product Description</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Detailed product description with features, benefits, and specifications..."
              className="w-full px-3 py-2 border rounded-md"
              rows={12}
            />
            <p className="text-sm text-gray-500 mt-2">
              You can use HTML formatting for rich text
            </p>
          </CardContent>
        </Card>
      )}

      {/* Specifications Tab */}
      {activeTab === 'specs' && (
        <Card>
          <CardHeader>
            <CardTitle>Product Specifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
              <p className="text-gray-500 mb-2">Specifications editor coming soon</p>
              <p className="text-sm text-gray-400">
                Add key-value specification pairs
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* SEO Tab */}
      {activeTab === 'seo' && (
        <Card>
          <CardHeader>
            <CardTitle>SEO Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Meta Title
              </label>
              <Input
                value={formData.meta_title}
                onChange={(e) => handleChange('meta_title', e.target.value)}
                placeholder="Product name - Brand | Stuti Creation Fitness"
                maxLength={60}
              />
              <p className="text-sm text-gray-500 mt-1">
                {formData.meta_title.length}/60 characters
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Meta Description
              </label>
              <textarea
                value={formData.meta_description}
                onChange={(e) => handleChange('meta_description', e.target.value)}
                placeholder="Brief description for search engines..."
                className="w-full px-3 py-2 border rounded-md"
                rows={3}
                maxLength={160}
              />
              <p className="text-sm text-gray-500 mt-1">
                {formData.meta_description.length}/160 characters
              </p>
            </div>

            {/* Google Search Preview */}
            <div className="border rounded-lg p-4 bg-gray-50">
              <p className="text-xs text-gray-500 mb-2">Google Search Preview</p>
              <div className="space-y-1">
                <p className="text-blue-600 text-lg">
                  {formData.meta_title || formData.name || 'Product Title'}
                </p>
                <p className="text-green-700 text-sm">
                  stuticreationfitness.in › product › {formData.slug || 'product-slug'}
                </p>
                <p className="text-sm text-gray-600">
                  {formData.meta_description || formData.short_description || 'Product description will appear here...'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between border-t pt-6">
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/products">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Cancel
          </Link>
        </Button>
        <Button type="submit" disabled={loading}>
          <Save className="h-4 w-4 mr-2" />
          {loading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  );
}
