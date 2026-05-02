import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface CartItem {
  product_id: number;
  variant_id?: number;
  quantity: number;
}

export async function POST(request: NextRequest) {
  try {
    const { items }: { items: CartItem[] } = await request.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Invalid request. Items array is required.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Fetch all product IDs
    const productIds = items.map((item) => item.product_id);

    // Fetch products from database
    const { data: products, error } = await supabase
      .from('products')
      .select('id, name, slug, stock_quantity, is_active, sell_price')
      .in('id', productIds);

    if (error) {
      console.error('Error fetching products:', error);
      return NextResponse.json(
        { error: 'Failed to validate cart items' },
        { status: 500 }
      );
    }

    // Validate each item
    const validationResults = items.map((item) => {
      const product = products?.find((p) => p.id === item.product_id);

      if (!product) {
        return {
          product_id: item.product_id,
          valid: false,
          error: 'Product not found',
        };
      }

      if (!product.is_active) {
        return {
          product_id: item.product_id,
          valid: false,
          error: 'Product is no longer available',
        };
      }

      if (product.stock_quantity < item.quantity) {
        return {
          product_id: item.product_id,
          valid: false,
          error: `Only ${product.stock_quantity} items available in stock`,
          available_quantity: product.stock_quantity,
        };
      }

      return {
        product_id: item.product_id,
        valid: true,
        product: {
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.sell_price,
          stock_quantity: product.stock_quantity,
        },
      };
    });

    // Check if all items are valid
    const allValid = validationResults.every((result) => result.valid);

    return NextResponse.json({
      valid: allValid,
      items: validationResults,
    });
  } catch (error) {
    console.error('Error validating cart:', error);
    return NextResponse.json(
      { error: 'Failed to validate cart' },
      { status: 500 }
    );
  }
}
