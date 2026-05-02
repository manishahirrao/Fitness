import { createClient } from '@/lib/supabase/server';
import { ProductForm } from '@/components/admin/product-form';

export const metadata = {
  title: 'Add New Product - Admin Panel',
  description: 'Create a new product',
};

async function getCategories() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('categories')
    .select('id, name, parent_id')
    .eq('is_active', true)
    .order('name');
  
  return data || [];
}

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Add New Product</h1>
        <p className="text-gray-600 mt-1">
          Create a new product in your catalog
        </p>
      </div>

      <ProductForm categories={categories} />
    </div>
  );
}
