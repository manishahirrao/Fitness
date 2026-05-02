import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get webhook signature from headers
    const signature = request.headers.get('x-razorpay-signature');
    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
    }

    // Get raw body
    const body = await request.text();

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(body)
      .digest('hex');

    if (expectedSignature !== signature) {
      console.error('Invalid webhook signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Parse webhook payload
    const payload = JSON.parse(body);
    const event = payload.event;
    const paymentEntity = payload.payload?.payment?.entity;
    const orderEntity = payload.payload?.order?.entity;

    console.log('Razorpay webhook event:', event);

    // Handle different webhook events
    switch (event) {
      case 'payment.captured':
        await handlePaymentCaptured(supabase, paymentEntity);
        break;

      case 'payment.failed':
        await handlePaymentFailed(supabase, paymentEntity);
        break;

      case 'order.paid':
        await handleOrderPaid(supabase, orderEntity);
        break;

      case 'refund.created':
        await handleRefundCreated(supabase, payload.payload?.refund?.entity);
        break;

      case 'refund.processed':
        await handleRefundProcessed(supabase, payload.payload?.refund?.entity);
        break;

      default:
        console.log('Unhandled webhook event:', event);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function handlePaymentCaptured(supabase: any, payment: any) {
  try {
    const razorpayPaymentId = payment.id;
    const razorpayOrderId = payment.order_id;
    const amount = payment.amount / 100; // Convert from paise to rupees

    // Check if already processed (idempotency)
    const { data: existingEvent } = await supabase
      .from('payment_events')
      .select('id')
      .eq('razorpay_payment_id', razorpayPaymentId)
      .eq('event_type', 'payment.captured')
      .single();

    if (existingEvent) {
      console.log('Payment already processed:', razorpayPaymentId);
      return;
    }

    // Find order by razorpay_order_id
    const { data: order } = await supabase
      .from('orders')
      .select('id, user_id, order_number')
      .eq('razorpay_order_id', razorpayOrderId)
      .single();

    if (!order) {
      console.error('Order not found for razorpay_order_id:', razorpayOrderId);
      return;
    }

    // Update order status
    await supabase
      .from('orders')
      .update({
        status: 'confirmed',
        payment_status: 'paid',
        razorpay_payment_id: razorpayPaymentId,
      })
      .eq('id', order.id);

    // Record payment event
    await supabase.from('payment_events').insert({
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      order_id: order.id,
      event_type: 'payment.captured',
      status: 'processed',
      amount,
    });

    // Create notification
    await supabase.from('notifications').insert({
      user_id: order.user_id,
      type: 'payment_success',
      title: 'Payment Successful',
      message: `Payment for order ${order.order_number} has been received successfully.`,
      link: `/account/orders/${order.id}`,
    });

    console.log('Payment captured successfully:', razorpayPaymentId);
  } catch (error) {
    console.error('Error handling payment.captured:', error);
  }
}

async function handlePaymentFailed(supabase: any, payment: any) {
  try {
    const razorpayPaymentId = payment.id;
    const razorpayOrderId = payment.order_id;
    const errorCode = payment.error_code;
    const errorDescription = payment.error_description;

    // Find order by razorpay_order_id
    const { data: order } = await supabase
      .from('orders')
      .select('id, user_id, order_number')
      .eq('razorpay_order_id', razorpayOrderId)
      .single();

    if (order) {
      // Update order status
      await supabase
        .from('orders')
        .update({
          status: 'cancelled',
          payment_status: 'failed',
          razorpay_payment_id: razorpayPaymentId,
        })
        .eq('id', order.id);

      // Create notification
      await supabase.from('notifications').insert({
        user_id: order.user_id,
        type: 'payment_failed',
        title: 'Payment Failed',
        message: `Payment for order ${order.order_number} failed. ${errorDescription || 'Please try again.'}`,
        link: `/account/orders/${order.id}`,
      });
    }

    // Record payment event
    await supabase.from('payment_events').insert({
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      order_id: order?.id,
      event_type: 'payment.failed',
      status: 'failed',
      error_code: errorCode,
      error_description: errorDescription,
    });

    console.log('Payment failed:', razorpayPaymentId, errorDescription);
  } catch (error) {
    console.error('Error handling payment.failed:', error);
  }
}

async function handleOrderPaid(supabase: any, order: any) {
  try {
    const razorpayOrderId = order.id;
    const amount = order.amount / 100;

    // Find order in database
    const { data: dbOrder } = await supabase
      .from('orders')
      .select('id, user_id, order_number')
      .eq('razorpay_order_id', razorpayOrderId)
      .single();

    if (!dbOrder) {
      console.error('Order not found for razorpay_order_id:', razorpayOrderId);
      return;
    }

    // Update order status
    await supabase
      .from('orders')
      .update({
        status: 'confirmed',
        payment_status: 'paid',
      })
      .eq('id', dbOrder.id);

    // Record event
    await supabase.from('payment_events').insert({
      razorpay_order_id: razorpayOrderId,
      order_id: dbOrder.id,
      event_type: 'order.paid',
      status: 'processed',
      amount,
    });

    console.log('Order paid:', razorpayOrderId);
  } catch (error) {
    console.error('Error handling order.paid:', error);
  }
}

async function handleRefundCreated(supabase: any, refund: any) {
  try {
    const refundId = refund.id;
    const paymentId = refund.payment_id;
    const amount = refund.amount / 100;

    // Find order by payment_id
    const { data: order } = await supabase
      .from('orders')
      .select('id, user_id, order_number')
      .eq('razorpay_payment_id', paymentId)
      .single();

    if (!order) {
      console.error('Order not found for payment_id:', paymentId);
      return;
    }

    // Update order status
    await supabase
      .from('orders')
      .update({
        status: 'refunded',
        payment_status: 'refunded',
      })
      .eq('id', order.id);

    // Record refund event
    await supabase.from('payment_events').insert({
      razorpay_payment_id: paymentId,
      order_id: order.id,
      event_type: 'refund.created',
      status: 'processing',
      amount,
      refund_id: refundId,
    });

    // Create notification
    await supabase.from('notifications').insert({
      user_id: order.user_id,
      type: 'refund_initiated',
      title: 'Refund Initiated',
      message: `Refund of ₹${amount} for order ${order.order_number} has been initiated.`,
      link: `/account/orders/${order.id}`,
    });

    console.log('Refund created:', refundId);
  } catch (error) {
    console.error('Error handling refund.created:', error);
  }
}

async function handleRefundProcessed(supabase: any, refund: any) {
  try {
    const refundId = refund.id;
    const paymentId = refund.payment_id;
    const amount = refund.amount / 100;

    // Find order by payment_id
    const { data: order } = await supabase
      .from('orders')
      .select('id, user_id, order_number')
      .eq('razorpay_payment_id', paymentId)
      .single();

    if (!order) {
      console.error('Order not found for payment_id:', paymentId);
      return;
    }

    // Record refund event
    await supabase.from('payment_events').insert({
      razorpay_payment_id: paymentId,
      order_id: order.id,
      event_type: 'refund.processed',
      status: 'processed',
      amount,
      refund_id: refundId,
    });

    // Create notification
    await supabase.from('notifications').insert({
      user_id: order.user_id,
      type: 'refund_completed',
      title: 'Refund Completed',
      message: `Refund of ₹${amount} for order ${order.order_number} has been processed successfully.`,
      link: `/account/orders/${order.id}`,
    });

    console.log('Refund processed:', refundId);
  } catch (error) {
    console.error('Error handling refund.processed:', error);
  }
}
