import { Suspense } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { OrdersTable } from '@/components/admin/orders-table';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

export const metadata = {
  title: 'Orders - Admin Panel',
  description: 'Manage customer orders',
};

interface SearchParams {
  search?: string;
  status?: string;
  payment_method?: string;
  date_from?: string;
  date_to?: string;
  sort?: string;
  page?: string;
}

async function getOrders(searchParams: SearchParams) {
  const supabase = await createClient();
  
  const page = parseInt(searchParams.page || '1');
  const limit = 50;
  const offset = (page - 1) * limit;

  let query = supabase
    .from('orders')
    .select(`
      id,
      order_number,
      created_at,
      total_amount,
      status,
      payment_method,
      payment_status,
      user_id,
      shipping_address,
      profiles!orders_user_id_fkey (
        full_name,
        email,
        phone
      )
    `, { count: 'exact' });

  // Search filter (order number, customer name, email, phone)
  if (searchParams.search) {
    const search = searchParams.search;
    query = query.or(`order_number.ilike.%${search}%`);
  }

  // Status filter
  if (searchParams.status) {
    query = query.eq('status', searchParams.status);
  }

  // Payment method filter
  if (searchParams.payment_method) {
    query = query.eq('payment_method', searchParams.payment_method);
  }

  // Date range filter
  if (searchParams.date_from) {
    query = query.gte('created_at', searchParams.date_from);
  }
  if (searchParams.date_to) {
    query = query.lte('created_at', searchParams.date_to);
  }

  // Sorting
  const sortBy = searchParams.sort || 'created_at';
  const sortOrder = sortBy.startsWith('-') ? 'asc' : 'desc';
  const sortField = sortBy.replace('-', '');
  query = query.order(sortField, { ascending: sortOrder === 'asc' });

  // Pagination
  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    console.error('Error fetching orders:', error);
    return { orders: [], total: 0, page, limit };
  }

  // Transform the data to ensure profiles is a single object, not an array
  const transformedOrders = (data || []).map((order: any) => ({
    ...order,
    profiles: Array.isArray(order.profiles) && order.profiles.length > 0
      ? order.profiles[0]
      : order.profiles || null,
  }));

  return {
    orders: transformedOrders,
    total: count || 0,
    page,
    limit,
  };
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const ordersData = await getOrders(searchParams);
  const totalPages = Math.ceil(ordersData.total / ordersData.limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-600 mt-1">
            Manage customer orders ({ordersData.total} total)
          </p>
        </div>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Order #, customer..."
              className="w-full px-3 py-2 border rounded-md"
              defaultValue={searchParams.search}
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              className="w-full px-3 py-2 border rounded-md"
              defaultValue={searchParams.status}
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          {/* Payment Method Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Method
            </label>
            <select
              className="w-full px-3 py-2 border rounded-md"
              defaultValue={searchParams.payment_method}
            >
              <option value="">All Methods</option>
              <option value="online">Online</option>
              <option value="cod">Cash on Delivery</option>
            </select>
          </div>

          {/* Date From */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              From Date
            </label>
            <input
              type="date"
              className="w-full px-3 py-2 border rounded-md"
              defaultValue={searchParams.date_from}
            />
          </div>

          {/* Date To */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              To Date
            </label>
            <input
              type="date"
              className="w-full px-3 py-2 border rounded-md"
              defaultValue={searchParams.date_to}
            />
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <Suspense fallback={<div>Loading orders...</div>}>
        <OrdersTable orders={ordersData.orders} />
      </Suspense>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t pt-4">
          <div className="text-sm text-gray-600">
            Showing {(ordersData.page - 1) * ordersData.limit + 1} to{' '}
            {Math.min(ordersData.page * ordersData.limit, ordersData.total)} of{' '}
            {ordersData.total} orders
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={ordersData.page === 1}
              asChild
            >
              <Link href={`?page=${ordersData.page - 1}`}>Previous</Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={ordersData.page === totalPages}
              asChild
            >
              <Link href={`?page=${ordersData.page + 1}`}>Next</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
