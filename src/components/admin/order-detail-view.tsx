'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Package, Truck, CheckCircle, XCircle, Clock } from 'lucide-react';

interface OrderDetailViewProps {
  order: any;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  refunded: 'bg-gray-100 text-gray-800',
};

const statusIcons: Record<string, any> = {
  pending: Clock,
  confirmed: CheckCircle,
  processing: Package,
  shipped: Truck,
  delivered: CheckCircle,
  cancelled: XCircle,
  refunded: XCircle,
};

export function OrderDetailView({ order }: OrderDetailViewProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(order.status);
  const [trackingNumber, setTrackingNumber] = useState(order.tracking_number || '');
  const [courierName, setCourierName] = useState(order.courier_name || '');
  const [notes, setNotes] = useState('');

  const handleStatusUpdate = async () => {
    if (selectedStatus === order.status && !notes) {
      toast.error('No changes to save');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: selectedStatus,
          tracking_number: trackingNumber || null,
          courier_name: courierName || null,
          notes: notes || null,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update order');
      }

      toast.success('Order updated successfully');
      setNotes('');
      router.refresh();
    } catch (error: any) {
      console.error('Error updating order:', error);
      toast.error(error.message || 'Failed to update order');
    } finally {
      setLoading(false);
    }
  };

  const shippingAddress = order.shipping_address;
  const StatusIcon = statusIcons[order.status] || Clock;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-6">
        {/* Order Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Order Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Current Status */}
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full ${statusColors[order.status]}`}>
                  <StatusIcon className="h-6 w-6" />
                </div>
                <div>
                  <div className="font-semibold capitalize">{order.status}</div>
                  <div className="text-sm text-gray-500">
                    {format(new Date(order.updated_at || order.created_at), 'MMM dd, yyyy hh:mm a')}
                  </div>
                </div>
              </div>

              {/* Status History (if available) */}
              <div className="text-sm text-gray-500 pl-16">
                Order placed on {format(new Date(order.created_at), 'MMM dd, yyyy hh:mm a')}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Items */}
        <Card>
          <CardHeader>
            <CardTitle>Order Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {order.order_items.map((item: any) => (
                <div key={item.id} className="flex items-center gap-4 pb-4 border-b last:border-0">
                  <div className="flex-1">
                    <div className="font-medium">{item.products.name}</div>
                    <div className="text-sm text-gray-500">SKU: {item.products.sku}</div>
                  </div>
                  <div className="text-sm text-gray-600">
                    Qty: {item.quantity}
                  </div>
                  <div className="text-sm text-gray-600">
                    ₹{item.unit_price.toLocaleString('en-IN')}
                  </div>
                  <div className="font-semibold">
                    ₹{item.total_price.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="mt-6 pt-6 border-t space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span>₹{order.subtotal_amount.toLocaleString('en-IN')}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span>
                  <span>-₹{order.discount_amount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span>₹{order.shipping_amount.toLocaleString('en-IN')}</span>
              </div>
              {order.cod_fee > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">COD Fee</span>
                  <span>₹{order.cod_fee.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">GST</span>
                <span>₹{order.gst_amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t">
                <span>Total</span>
                <span>₹{order.total_amount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Status Update */}
        <Card>
          <CardHeader>
            <CardTitle>Update Order Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>

            {(selectedStatus === 'shipped' || order.status === 'shipped') && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tracking Number
                  </label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="Enter tracking number"
                    className="w-full px-3 py-2 border rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Courier Name
                  </label>
                  <select
                    value={courierName}
                    onChange={(e) => setCourierName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="">Select Courier</option>
                    <option value="Delhivery">Delhivery</option>
                    <option value="Blue Dart">Blue Dart</option>
                    <option value="DTDC">DTDC</option>
                    <option value="India Post">India Post</option>
                    <option value="FedEx">FedEx</option>
                    <option value="DHL">DHL</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this status update..."
                className="w-full px-3 py-2 border rounded-md"
                rows={3}
              />
            </div>

            <Button
              onClick={handleStatusUpdate}
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Updating...' : 'Update Order'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Customer Information */}
        <Card>
          <CardHeader>
            <CardTitle>Customer Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-sm text-gray-500">Name</div>
              <div className="font-medium">
                {order.profiles?.full_name || 'Guest'}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Email</div>
              <div className="font-medium">{order.profiles?.email}</div>
            </div>
            {order.profiles?.phone && (
              <div>
                <div className="text-sm text-gray-500">Phone</div>
                <div className="font-medium">{order.profiles.phone}</div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Shipping Address */}
        <Card>
          <CardHeader>
            <CardTitle>Shipping Address</CardTitle>
          </CardHeader>
          <CardContent>
            {shippingAddress ? (
              <div className="text-sm space-y-1">
                <div className="font-medium">{shippingAddress.full_name}</div>
                <div>{shippingAddress.phone}</div>
                <div>{shippingAddress.address_line1}</div>
                {shippingAddress.address_line2 && (
                  <div>{shippingAddress.address_line2}</div>
                )}
                <div>
                  {shippingAddress.city}, {shippingAddress.state} {shippingAddress.pincode}
                </div>
                <div>{shippingAddress.country}</div>
              </div>
            ) : (
              <div className="text-sm text-gray-500">No address provided</div>
            )}
          </CardContent>
        </Card>

        {/* Payment Information */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-sm text-gray-500">Payment Method</div>
              <div className="font-medium capitalize">
                {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Payment Status</div>
              <Badge className={`capitalize ${
                order.payment_status === 'paid' ? 'bg-green-100 text-green-800' :
                order.payment_status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {order.payment_status}
              </Badge>
            </div>
            {order.gateway_order_id && (
              <div>
                <div className="text-sm text-gray-500">Gateway Order ID</div>
                <div className="font-mono text-xs">{order.gateway_order_id}</div>
              </div>
            )}
            {order.gateway_payment_id && (
              <div>
                <div className="text-sm text-gray-500">Payment ID</div>
                <div className="font-mono text-xs">{order.gateway_payment_id}</div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tracking Information */}
        {order.tracking_number && (
          <Card>
            <CardHeader>
              <CardTitle>Tracking Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="text-sm text-gray-500">Tracking Number</div>
                <div className="font-mono text-sm">{order.tracking_number}</div>
              </div>
              {order.courier_name && (
                <div>
                  <div className="text-sm text-gray-500">Courier</div>
                  <div className="font-medium">{order.courier_name}</div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
