import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import Razorpay from 'razorpay';

// Initialize Razorpay instance only when needed
function getRazorpayInstance() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay credentials not configured');
  }
  
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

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
    const { cart_items, address_id, coupon_code, payment_method } = body;

    // Validate required fields
    if (!cart_items || !Array.isArray(cart_items) || cart_items.length === 0) {
      return NextResponse.json({ error: 'Cart items are required' }, { status: 400 });
    }

    if (!address_id) {
      return NextResponse.json({ error: 'Shipping address is required' }, { status: 400 });
    }

    if (!payment_method || !['razorpay', 'cod'].includes(payment_method)) {
      return NextResponse.json({ error: 'Invalid payment method' }, { status: 400 });
    }

    // Validate cart items and calculate totals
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
      const { data: coupon, error: couponError } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', coupon_code.toUpperCase())
        .eq('is_active', true)
        .single();

      if (couponError || !coupon) {
        return NextResponse.json({ error: 'Invalid coupon code' }, { status: 400 });
      }

      // Validate coupon
      const now = new Date();
      const validFrom = new Date(coupon.valid_from);
      const validUntil = new Date(coupon.valid_until);

      if (now < validFrom || now > validUntil) {
        return NextResponse.json({ error: 'Coupon has expired' }, { status: 400 });
      }

      if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) {
        return NextResponse.json({ error: 'Coupon usage limit reached' }, { status: 400 });
      }

      if (coupon.min_order_value && subtotal < coupon.min_order_value) {
        return NextResponse.json(
          { error: `Minimum order value of ₹${coupon.min_order_value} required` },
          { status: 400 }
        );
      }

      // Calculate discount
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

    // Calculate shipping (flat rate for now)
    const shipping = subtotal >= 999 ? 0 : 50;

    // Calculate tax (18% GST)
    const taxableAmount = subtotal - discount;
    const tax = (taxableAmount * 18) / 100;

    // Calculate total
    const total = subtotal - discount + shipping + tax;

    // Validate address
    const { data: address, error: addressError } = await supabase
      .from('addresses')
      .select('*')
      .eq('id', address_id)
      .eq('user_id', user.id)
      .single();

    if (addressError || !address) {
      return NextResponse.json({ error: 'Invalid shipping address' }, { status: 400 });
    }

    // For COD orders, create order directly
    if (payment_method === 'cod') {
      // Generate order number
      const orderNumber = `ORD${Date.now()}${Math.floor(Math.random() * 1000)}`;

      // Create order in database
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          order_number: orderNumber,
          status: 'pending',
          payment_method: 'cod',
          payment_status: 'pending',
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

      return NextResponse.json({
        success: true,
        payment_method: 'cod',
        order_id: order.id,
        order_number: orderNumber,
      });
    }

    // For Razorpay orders, create Razorpay order
    try {
      const razorpay = getRazorpayInstance();
      const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(total * 100), // Amount in paise
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
        notes: {
          user_id: user.id,
          address_id: address_id,
          coupon_code: coupon_code || '',
          cart_items: JSON.stringify(validatedItems),
        },
      });

      return NextResponse.json({
        success: true,
        payment_method: 'razorpay',
        razorpay_order_id: razorpayOrder.id,
        amount: total,
        currency: 'INR',
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        order_details: {
          subtotal,
          discount,
          shipping,
          tax,
          total,
          items: validatedItems,
        },
      });
    } catch (razorpayError: any) {
      console.error('Razorpay error:', razorpayError);
      return NextResponse.json(
        { error: 'Failed to create payment order' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error in create-order:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
