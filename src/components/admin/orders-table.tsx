'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Eye } from 'lucide-react';
import { format } from 'date-fns';

interface Order {
  id: number;
  order_number: string;
  created_at: string;
  total_amount: number;
  status: string;
  payment_method: string;
  payment_status: string;
  profiles: {
    full_name: string;
    email: string;
    phone: string | null;
  } | null;
}

interface OrdersTableProps {
  orders: Order[];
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

const paymentStatusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  paid: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  refunded: 'bg-gray-100 text-gray-800',
};

export function OrdersTable({ orders }: OrdersTableProps) {
  if (orders.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
        <p className="text-gray-500">No orders found</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order #</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Payment Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-mono text-sm font-medium">
                {order.order_number}
              </TableCell>
              <TableCell>
                <div>
                  <div className="font-medium">
                    {order.profiles?.full_name || 'Guest'}
                  </div>
                  <div className="text-sm text-gray-500">
                    {order.profiles?.email}
                  </div>
                  {order.profiles?.phone && (
                    <div className="text-sm text-gray-500">
                      {order.profiles.phone}
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {format(new Date(order.created_at), 'MMM dd, yyyy')}
                </div>
                <div className="text-xs text-gray-500">
                  {format(new Date(order.created_at), 'hh:mm a')}
                </div>
              </TableCell>
              <TableCell className="font-semibold">
                ₹{order.total_amount.toLocaleString('en-IN')}
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="capitalize">
                  {order.payment_method === 'cod' ? 'COD' : 'Online'}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge
                  className={`capitalize ${
                    statusColors[order.status] || 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {order.status}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge
                  className={`capitalize ${
                    paymentStatusColors[order.payment_status] ||
                    'bg-gray-100 text-gray-800'
                  }`}
                >
                  {order.payment_status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/admin/orders/${order.id}`}>
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
