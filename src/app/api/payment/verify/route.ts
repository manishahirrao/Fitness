import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      cart_items,
      address_id,
      coupon_code,
    } = body;

    // Validate required fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: 'Missing payment details' }, { status: 400 });
    }

    // Verify Razorpay signature
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
    }

    // Check if payment already processed (idempotency)
    const { data: existingPayment } = await supabase
      .from('payment_events')
      .select('id, order_id')
      .eq('razorpay_payment_id', razorpay_payment_id)
      .single();

    if (existingPayment) {
      return NextResponse.json({
        success: true,
        already_processed: true,
        order_id: existingPayment.order_id,
      });
    }

    // Validate cart items and calculate totals (same as create-order)
    let subtotal = 0;
    const validatedItems = [];

    for (const item of cart_items) {
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('id, name, sell_price, stock_quantity, is_active')
        .eq('id', item.product_id)
        .single();

      if (productError || !product) {
        return NextResponse.json(
          { error: `Product not found: ${item.product_id}` },
          { status: 400 }
        );
      }

      if (!product.is_active) {
        return NextResponse.json(
          { error: `Product is not available: ${product.name}` },
          { status: 400 }
        );
      }

      if (product.stock_quantity < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for: ${product.name}` },
          { status: 400 }
        );
      }

      const itemTotal = product.sell_price * item.quantity;
      subtotal += itemTotal;

      validatedItems.push({
        product_id: product.id,
        product_name: product.name,
        quantity: item.quantity,
        price: product.sell_price,
        total: itemTotal,
      });
    }

    // Apply coupon if provided
    let discount = 0;
    let couponId = null;

    if (coupon_code) {
      const { data: coupon } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', coupon_code.toUpperCase())
        .eq('is_active', true)
        .single();

      if (coupon) {
        if (coupon.discount_type === 'percentage') {
          discount = (subtotal * coupon.discount_value) / 100;
          if (coupon.max_discount && discount > coupon.max_discount) {
            discount = coupon.max_discount;
          }
        } else {
          discount = coupon.discount_value;
        }
        couponId = coupon.id;
      }
    }

    // Calculate shipping and tax
    const shipping = subtotal >= 999 ? 0 : 50;
    const taxableAmount = subtotal - discount;
    const tax = (taxableAmount * 18) / 100;
    const total = subtotal - discount + shipping + tax;

    // Get address
    const { data: address } = await supabase
      .from('addresses')
      .select('*')
      .eq('id', address_id)
      .eq('user_id', user.id)
      .single();

    if (!address) {
      return NextResponse.json({ error: 'Invalid shipping address' }, { status: 400 });
    }

    // Generate order number
    const orderNumber = `ORD${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Create order in database
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        order_number: orderNumber,
        status: 'confirmed',
        payment_method: 'razorpay',
        payment_status: 'paid',
        razorpay_order_id,
        razorpay_payment_id,
        subtotal,
        discount,
        shipping,
        tax,
        total,
        coupon_id: couponId,
        shipping_address: address,
      })
      .select()
      .single();

    if (orderError) {
      console.error('Error creating order:', orderError);
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }

    // Create order items
    const orderItems = validatedItems.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      product_name: item.product_name,
      quantity: item.quantity,
      price: item.price,
      total: item.total,
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);

    if (itemsError) {
      console.error('Error creating order items:', itemsError);
      // Rollback order
      await supabase.from('orders').delete().eq('id', order.id);
      return NextResponse.json({ error: 'Failed to create order items' }, { status: 500 });
    }

    // Decrement stock for each product
    for (const item of validatedItems) {
      await supabase.rpc('decrement_stock', {
        product_id: item.product_id,
        quantity: item.quantity,
      });
    }

    // Increment coupon usage if applicable
    if (couponId) {
      await supabase.rpc('increment_coupon_usage', { coupon_id: couponId });
    }

    // Record payment event for idempotency
    await supabase.from('payment_events').insert({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      order_id: order.id,
      event_type: 'payment.captured',
      status: 'processed',
    });

    // Create notification for user
    await supabase.from('notifications').insert({
      user_id: user.id,
      type: 'order_confirmed',
      title: 'Order Confirmed',
      message: `Your order ${orderNumber} has been confirmed and will be processed soon.`,
      link: `/account/orders/${order.id}`,
    });

    return NextResponse.json({
      success: true,
      order_id: order.id,
      order_number: orderNumber,
    });
  } catch (error) {
    console.error('Error in verify payment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
