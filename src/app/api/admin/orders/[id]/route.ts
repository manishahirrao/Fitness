import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// PATCH /api/admin/orders/[id] - Update order status
export async function PATCH(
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
    const orderId = parseInt(id);
    if (isNaN(orderId)) {
      return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 });
    }

    // Parse request body
    const body = await request.json();

    // Validate status
    const validStatuses = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
      'refunded',
    ];

    if (body.status && !validStatuses.includes(body.status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // Get existing order
    const { data: existingOrder, error: fetchError } = await supabase
      .from('orders')
      .select('id, status, user_id')
      .eq('id', orderId)
      .single();

    if (fetchError || !existingOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Prepare update data
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (body.status) {
      updateData.status = body.status;
    }

    if (body.tracking_number !== undefined) {
      updateData.tracking_number = body.tracking_number;
    }

    if (body.courier_name !== undefined) {
      updateData.courier_name = body.courier_name;
    }

    // Update order
    const { data: order, error: updateError } = await supabase
      .from('orders')
      .update(updateData)
      .eq('id', orderId)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating order:', updateError);
      return NextResponse.json(
        { error: 'Failed to update order', details: updateError.message },
        { status: 500 }
      );
    }

    // Create notification for customer if status changed
    if (body.status && body.status !== existingOrder.status && existingOrder.user_id) {
      const notificationMessages: Record<string, { title: string; body: string }> = {
        confirmed: {
          title: 'Order Confirmed',
          body: 'Your order has been confirmed and is being prepared.',
        },
        processing: {
          title: 'Order Processing',
          body: 'Your order is being processed and will be shipped soon.',
        },
        shipped: {
          title: 'Order Shipped',
          body: `Your order has been shipped${body.tracking_number ? ` with tracking number ${body.tracking_number}` : ''}.`,
        },
        delivered: {
          title: 'Order Delivered',
          body: 'Your order has been delivered. Thank you for shopping with us!',
        },
        cancelled: {
          title: 'Order Cancelled',
          body: 'Your order has been cancelled.',
        },
        refunded: {
          title: 'Order Refunded',
          body: 'Your order has been refunded. The amount will be credited to your account.',
        },
      };

      const notification = notificationMessages[body.status];
      if (notification) {
        await supabase.from('notifications').insert({
          user_id: existingOrder.user_id,
          type: 'order_update',
          title: notification.title,
          body: notification.body,
          link: `/account/orders/${orderId}`,
          is_read: false,
        });
      }
    }

    // TODO: Send email notification based on status change
    // This will be implemented in the email notifications phase

    // Revalidate relevant pages
    revalidatePath('/admin/orders');
    revalidatePath(`/admin/orders/${orderId}`);
    if (existingOrder.user_id) {
      revalidatePath('/account/orders');
      revalidatePath(`/account/orders/${orderId}`);
    }

    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    console.error('Error in PATCH /api/admin/orders/[id]:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
