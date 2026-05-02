import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// PUT /api/admin/products/[id] - Update product
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();

    // Check authentication and authorization
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin or manager
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || !['admin', 'manager'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;
    const productId = parseInt(id);
    if (isNaN(productId)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    // Get existing product
    const { data: existingProduct, error: fetchError } = await supabase
      .from('products')
      .select('slug, category_id')
      .eq('id', productId)
      .single();

    if (fetchError || !existingProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Parse request body
    const body = await request.json();

    // Check if SKU is being changed and if it already exists
    if (body.sku) {
      const { data: existingSku } = await supabase
        .from('products')
        .select('id')
        .eq('sku', body.sku)
        .neq('id', productId)
        .single();

      if (existingSku) {
        return NextResponse.json(
          { error: 'SKU already exists' },
          { status: 400 }
        );
      }
    }

    // Check if slug is being changed and if it already exists
    if (body.slug && body.slug !== existingProduct.slug) {
      const { data: existingSlug } = await supabase
        .from('products')
        .select('id')
        .eq('slug', body.slug)
        .neq('id', productId)
        .single();

      if (existingSlug) {
        return NextResponse.json(
          { error: 'Slug already exists' },
          { status: 400 }
        );
      }
    }

    // Update product
    const { data: product, error: updateError } = await supabase
      .from('products')
      .update({
        name: body.name,
        sku: body.sku,
        slug: body.slug,
        brand: body.brand,
        category_id: body.category_id,
        description: body.description || null,
        short_description: body.short_description || null,
        mrp: body.mrp,
        sell_price: body.sell_price,
        cost_price: body.cost_price || null,
        gst_percent: body.gst_percent || 18,
        hsn_code: body.hsn_code || null,
        stock_quantity: body.stock_quantity || 0,
        low_stock_threshold: body.low_stock_threshold || 10,
        weight_grams: body.weight_grams || null,
        tags: body.tags || [],
        is_active: body.is_active ?? true,
        is_featured: body.is_featured ?? false,
        is_best_seller: body.is_best_seller ?? false,
        is_new_arrival: body.is_new_arrival ?? false,
        meta_title: body.meta_title || null,
        meta_description: body.meta_description || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', productId)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating product:', updateError);
      return NextResponse.json(
        { error: 'Failed to update product', details: updateError.message },
        { status: 500 }
      );
    }

    // Revalidate relevant pages
    revalidatePath('/admin/products');
    revalidatePath(`/product/${existingProduct.slug}`);
    if (body.slug && body.slug !== existingProduct.slug) {
      revalidatePath(`/product/${body.slug}`);
    }
    revalidatePath('/');

    // Revalidate old and new category pages if category changed
    if (body.category_id && body.category_id !== existingProduct.category_id) {
      const { data: oldCategory } = await supabase
        .from('categories')
        .select('slug')
        .eq('id', existingProduct.category_id)
        .single();

      if (oldCategory) {
        revalidatePath(`/category/${oldCategory.slug}`);
      }
    }

    const { data: newCategory } = await supabase
      .from('categories')
      .select('slug')
      .eq('id', body.category_id)
      .single();

    if (newCategory) {
      revalidatePath(`/category/${newCategory.slug}`);
    }

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    console.error('Error in PUT /api/admin/products/[id]:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/products/[id] - Soft delete product
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();

    // Check authentication and authorization
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - Admin only' }, { status: 403 });
    }

    const { id } = await params;
    const productId = parseInt(id);
    if (isNaN(productId)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    // Soft delete by setting is_active to false
    const { data: product, error: deleteError } = await supabase
      .from('products')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', productId)
      .select('slug, category_id')
      .single();

    if (deleteError) {
      console.error('Error deleting product:', deleteError);
      return NextResponse.json(
        { error: 'Failed to delete product', details: deleteError.message },
        { status: 500 }
      );
    }

    // Revalidate relevant pages
    revalidatePath('/admin/products');
    revalidatePath(`/product/${product.slug}`);
    revalidatePath('/');

    const { data: category } = await supabase
      .from('categories')
      .select('slug')
      .eq('id', product.category_id)
      .single();

    if (category) {
      revalidatePath(`/category/${category.slug}`);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error in DELETE /api/admin/products/[id]:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
