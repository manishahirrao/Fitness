import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface OrderItem {
  product_id: number;
  variant_id?: number;
  quantity: number;
  unit_price: number;
}

interface CreateOrderRequest {
  items: OrderItem[];
  address: {
    full_name: string;
    phone: string;
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  payment_method: 'online' | 'cod';
  coupon_code?: string;
  coupon_id?: number;
  discount_amount?: number;
  guest_email?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateOrderRequest = await request.json();
    const { items, address, payment_method, coupon_code, coupon_id, discount_amount, guest_email } = body;

    // Validate request
    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      );
    }

    if (!address || !address.full_name || !address.phone || !address.address_line1) {
      return NextResponse.json(
        { error: 'Invalid address information' },
        { status: 400 }
      );
    }

    if (!payment_method || !['online', 'cod'].includes(payment_method)) {
      return NextResponse.json(
        { error: 'Invalid payment method' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Get user session (optional for guest checkout)
    const { data: { user } } = await supabase.auth.getUser();

    // If not logged in and no guest email, return error
    if (!user && !guest_email) {
      return NextResponse.json(
        { error: 'User authentication or guest email required' },
        { status: 401 }
      );
    }

    // Calculate order totals
    let subtotal = 0;
    const orderItems = [];

    // Fetch product details and validate stock
    for (const item of items) {
      const { data: product, error } = await supabase
        .from('products')
        .select('id, name, sku, sell_price, stock_quantity, gst_percent, image_url')
        .eq('id', item.product_id)
        .eq('is_active', true)
        .single();

      if (error || !product) {
        return NextResponse.json(
          { error: `Product ${item.product_id} not found or unavailable` },
          { status: 400 }
        );
      }

      if (product.stock_quantity < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name}. Only ${product.stock_quantity} available.` },
          { status: 400 }
        );
      }

      const lineTotal = product.sell_price * item.quantity;
      subtotal += lineTotal;

      orderItems.push({
        product_id: product.id,
        variant_id: item.variant_id || null,
        product_name: product.name,
        product_sku: product.sku,
        image_url: product.image_url,
        quantity: item.quantity,
        unit_price: product.sell_price,
        total_price: lineTotal,
        gst_percent: product.gst_percent,
      });
    }

    // Calculate shipping (free above ₹499)
    const shippingAmount = subtotal >= 499 ? 0 : 49;

    // Add COD fee if applicable
    const codFee = payment_method === 'cod' ? 30 : 0;

    // Calculate GST (simplified - using average GST)
    const gstAmount = subtotal * 0.18; // 18% GST

    // Calculate total
    const totalAmount = subtotal - (discount_amount || 0) + shippingAmount + codFee + gstAmount;

    // Generate order number using RPC function
    const { data: orderNumberData, error: orderNumberError } = await supabase
      .rpc('generate_order_number');

    if (orderNumberError) {
      console.error('Error generating order number:', orderNumberError);
      return NextResponse.json(
        { error: 'Failed to generate order number' },
        { status: 500 }
      );
    }

    const orderNumber = orderNumberData;

    // Create order in database
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: user?.id || null,
        guest_email: guest_email || null,
        address_snapshot: address,
        status: 'pending',
        payment_status: payment_method === 'cod' ? 'pending' : 'pending',
        payment_method: payment_method,
        subtotal: subtotal,
        coupon_code: coupon_code || null,
        coupon_id: coupon_id || null,
        discount_amount: discount_amount || 0,
        shipping_amount: shippingAmount,
        cod_fee: codFee,
        gst_amount: gstAmount,
        total_amount: totalAmount,
      })
      .select()
      .single();

    if (orderError) {
      console.error('Error creating order:', orderError);
      return NextResponse.json(
        { error: 'Failed to create order' },
        { status: 500 }
      );
    }

    // Create order items
    const orderItemsWithOrderId = orderItems.map((item) => ({
      ...item,
      order_id: order.id,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsWithOrderId);

    if (itemsError) {
      console.error('Error creating order items:', itemsError);
      // Rollback order creation
      await supabase.from('orders').delete().eq('id', order.id);
      return NextResponse.json(
        { error: 'Failed to create order items' },
        { status: 500 }
      );
    }

    // Decrement stock for each product
    for (const item of items) {
      const { error: stockError } = await supabase.rpc('decrement_stock', {
        product_id: item.product_id,
        quantity: item.quantity,
      });

      if (stockError) {
        console.error('Error decrementing stock:', stockError);
        // Note: In production, this should be handled in a transaction
      }
    }

    // For COD orders, mark as confirmed immediately
    if (payment_method === 'cod') {
      await supabase
        .from('orders')
        .update({ status: 'confirmed' })
        .eq('id', order.id);
    }

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        order_number: order.order_number,
        total_amount: order.total_amount,
        payment_method: order.payment_method,
        status: payment_method === 'cod' ? 'confirmed' : 'pending',
      },
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
