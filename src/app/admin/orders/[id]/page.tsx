import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { OrderDetailView } from '@/components/admin/order-detail-view';

export const metadata = {
  title: 'Order Details - Admin Panel',
  description: 'View and manage order details',
};

async function getOrderDetails(orderId: number) {
  const supabase = await createClient();

  // Fetch order with all related data
  const { data: order, error } = await supabase
    .from('orders')
    .select(`
      *,
      profiles (
        full_name,
        email,
        phone
      ),
      order_items (
        id,
        product_id,
        quantity,
        unit_price,
        total_price,
        products (
          name,
          sku,
          slug
        )
      )
    `)
    .eq('id', orderId)
    .single();

  if (error || !order) {
    return null;
  }

  return order;
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orderId = parseInt(id);
  
  if (isNaN(orderId)) {
    notFound();
  }

  const order = await getOrderDetails(orderId);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Order {order.order_number}
        </h1>
        <p className="text-gray-600 mt-1">
          View and manage order details
        </p>
      </div>

      <OrderDetailView order={order} />
    </div>
  );
}
