import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Package,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import type { Order } from '@/types';

interface OrderDetailPageProps {
  params: {
    id: string;
  };
}

// Helper functions (same as orders page)
function getStatusColor(status: Order['status']) {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    packed: 'bg-purple-100 text-purple-800',
    shipped: 'bg-indigo-100 text-indigo-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    return_requested: 'bg-orange-100 text-orange-800',
    returned: 'bg-gray-100 text-gray-800',
    refunded: 'bg-gray-100 text-gray-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

function getStatusLabel(status: Order['status']) {
  const labels = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    packed: 'Packed',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    return_requested: 'Return Requested',
    returned: 'Returned',
    refunded: 'Refunded',
  };
  return labels[status] || status;
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/account/orders');
  }

  // Fetch order details
  const { data: order, error } = await supabase
    .from('orders')
    .select(
      `
      *,
      order_items:order_items(
        id,
        product_id,
        product_name,
        product_sku,
        image_url,
        quantity,
        unit_price,
        total_price
      )
    `
    )
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single();

  if (error || !order) {
    notFound();
  }

  // Parse address snapshot
  const address = order.address_snapshot || {};

  // Order timeline
  const timeline = [
    {
      status: 'confirmed',
      label: 'Order Confirmed',
      icon: CheckCircle,
      completed: ['confirmed', 'packed', 'shipped', 'delivered'].includes(order.status),
    },
    {
      status: 'packed',
      label: 'Packed',
      icon: Package,
      completed: ['packed', 'shipped', 'delivered'].includes(order.status),
    },
    {
      status: 'shipped',
      label: 'Shipped',
      icon: Truck,
      completed: ['shipped', 'delivered'].includes(order.status),
    },
    {
      status: 'delivered',
      label: 'Delivered',
      icon: CheckCircle,
      completed: order.status === 'delivered',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" asChild>
        <Link href="/account/orders">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Orders
        </Link>
      </Button>

      {/* Order Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold mb-2">Order #{order.order_number}</h1>
            <p className="text-muted-foreground">
              Placed on{' '}
              {new Date(order.created_at).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
          <Badge className={getStatusColor(order.status)}>
            {getStatusLabel(order.status)}
          </Badge>
        </div>

        {/* Order Timeline */}
        {order.status !== 'cancelled' && order.status !== 'refunded' && (
          <div className="mt-6">
            <div className="flex items-center justify-between">
              {timeline.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.status} className="flex items-center flex-1">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          step.completed
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-200 text-gray-400'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`mt-2 text-xs font-medium ${
                          step.completed ? 'text-gray-900' : 'text-gray-400'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                    {index < timeline.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 mx-2 ${
                          step.completed ? 'bg-green-500' : 'bg-gray-200'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-bold mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.order_items.map((item: any) => (
                <div key={item.id} className="flex gap-4">
                  <div className="relative w-20 h-20 bg-gray-100 rounded flex-shrink-0">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.product_name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Package className="w-8 h-8 text-gray-400 absolute inset-0 m-auto" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium mb-1">{item.product_name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      SKU: {item.product_sku}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        Qty: {item.quantity}
                      </p>
                      <p className="font-semibold">
                        ₹{item.total_price.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tracking Info */}
          {order.tracking_number && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-bold mb-4">Tracking Information</h2>
              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium mb-1">
                    {order.courier_name || 'Courier'}
                  </p>
                  <p className="text-sm text-muted-foreground mb-2">
                    Tracking Number: {order.tracking_number}
                  </p>
                  <Button variant="outline" size="sm">
                    Track Package
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="space-y-6">
          {/* Delivery Address */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold">Delivery Address</h2>
            </div>
            <div className="text-sm space-y-1">
              <p className="font-medium">{address.full_name}</p>
              <p className="text-muted-foreground">{address.address_line1}</p>
              {address.address_line2 && (
                <p className="text-muted-foreground">{address.address_line2}</p>
              )}
              <p className="text-muted-foreground">
                {address.city}, {address.state} - {address.pincode}
              </p>
              <p className="text-muted-foreground">Phone: {address.phone}</p>
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold">Payment</h2>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Method</span>
                <span className="font-medium">
                  {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge
                  variant={order.payment_status === 'paid' ? 'default' : 'secondary'}
                >
                  {order.payment_status}
                </Badge>
              </div>
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-bold mb-4">Price Details</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>₹{order.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{order.discount_amount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>
                  {order.shipping_amount === 0
                    ? 'FREE'
                    : `₹${order.shipping_amount.toLocaleString('en-IN')}`}
                </span>
              </div>
              {order.cod_fee > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">COD Fee</span>
                  <span>₹{order.cod_fee.toLocaleString('en-IN')}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>₹{order.total_amount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          {(order.status === 'pending' || order.status === 'confirmed') && (
            <Button variant="outline" className="w-full">
              Cancel Order
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
