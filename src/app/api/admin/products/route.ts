import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// POST /api/admin/products - Create new product
export async function POST(request: NextRequest) {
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

    // Parse request body
    const body = await request.json();

    // Validate required fields
    if (!body.name || !body.sku || !body.category_id) {
      return NextResponse.json(
        { error: 'Missing required fields: name, sku, category_id' },
        { status: 400 }
      );
    }

    if (!body.sell_price || !body.mrp) {
      return NextResponse.json(
        { error: 'Missing required fields: sell_price, mrp' },
        { status: 400 }
      );
    }

    // Check if SKU already exists
    const { data: existingSku } = await supabase
      .from('products')
      .select('id')
      .eq('sku', body.sku)
      .single();

    if (existingSku) {
      return NextResponse.json(
        { error: 'SKU already exists' },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const { data: existingSlug } = await supabase
      .from('products')
      .select('id')
      .eq('slug', body.slug)
      .single();

    if (existingSlug) {
      return NextResponse.json(
        { error: 'Slug already exists' },
        { status: 400 }
      );
    }

    // Create product
    const { data: product, error: createError } = await supabase
      .from('products')
      .insert({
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
      })
      .select()
      .single();

    if (createError) {
      console.error('Error creating product:', createError);
      return NextResponse.json(
        { error: 'Failed to create product', details: createError.message },
        { status: 500 }
      );
    }

    // Revalidate relevant pages
    revalidatePath('/admin/products');
    revalidatePath(`/product/${product.slug}`);
    revalidatePath('/');

    // Get category slug for revalidation
    const { data: category } = await supabase
      .from('categories')
      .select('slug')
      .eq('id', body.category_id)
      .single();

    if (category) {
      revalidatePath(`/category/${category.slug}`);
    }

    return NextResponse.json(
      { success: true, product },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error in POST /api/admin/products:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
