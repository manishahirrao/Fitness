import { createClient } from '@/lib/supabase/server';
import { DashboardStats } from '@/components/admin/dashboard-stats';
import { RecentOrders } from '@/components/admin/recent-orders';
import { LowStockAlerts } from '@/components/admin/low-stock-alerts';
import { RevenueChart } from '@/components/admin/revenue-chart';

export const metadata = {
  title: 'Dashboard - Admin Panel',
  description: 'Admin dashboard with key metrics and insights',
};

async function getDashboardData() {
  const supabase = await createClient();

  // Fetch all data in parallel
  const [
    todayRevenueResult,
    todayOrdersResult,
    activeProductsResult,
    lowStockCountResult,
    recentOrdersResult,
    lowStockProductsResult,
  ] = await Promise.all([
    // Today's revenue
    supabase.rpc('get_today_revenue'),
    
    // Today's orders count
    supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', new Date().toISOString().split('T')[0]),
    
    // Active products count
    supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true),
    
    // Low stock count
    supabase.rpc('get_low_stock_count'),
    
    // Recent orders (last 10)
    supabase
      .from('orders')
      .select(`
        id,
        order_number,
        created_at,
        total_amount,
        status,
        user_id
      `)
      .order('created_at', { ascending: false })
      .limit(10),
    
    // Low stock products (products where stock < threshold)
    supabase
      .from('products')
      .select('id, name, sku, stock_quantity, low_stock_threshold')
      .eq('is_active', true)
      .order('stock_quantity', { ascending: true })
      .limit(50), // Get more to filter client-side
  ]);

  // Fetch profiles for recent orders
  const orderUserIds = (recentOrdersResult.data || []).map((o: any) => o.user_id).filter(Boolean);
  let profiles: Record<string, any> = {};
  
  if (orderUserIds.length > 0) {
    const { data: profilesData } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .in('id', orderUserIds);
    
    if (profilesData) {
      profiles = profilesData.reduce((acc: any, p: any) => {
        acc[p.id] = p;
        return acc;
      }, {});
    }
  }

  // Attach profiles to orders
  const ordersWithProfiles = (recentOrdersResult.data || []).map((order: any) => ({
    ...order,
    profiles: order.user_id ? profiles[order.user_id] || null : null,
  }));

  // Filter low stock products client-side
  const allProducts = lowStockProductsResult.data || [];
  const lowStockProducts = allProducts
    .filter((p) => p.stock_quantity < p.low_stock_threshold)
    .slice(0, 10);

  return {
    todayRevenue: todayRevenueResult.data || 0,
    todayOrders: todayOrdersResult.count || 0,
    activeProducts: activeProductsResult.count || 0,
    lowStockCount: lowStockCountResult.data || 0,
    recentOrders: ordersWithProfiles,
    lowStockProducts,
  };
}

export default async function AdminDashboard() {
  const data = await getDashboardData();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Welcome back! Here's what's happening with your store today.
        </p>
      </div>

      {/* Stats Cards */}
      <DashboardStats
        todayRevenue={data.todayRevenue}
        todayOrders={data.todayOrders}
        activeProducts={data.activeProducts}
        lowStockCount={data.lowStockCount}
      />

      {/* Revenue Chart */}
      <RevenueChart />

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentOrders orders={data.recentOrders} />
        <LowStockAlerts products={data.lowStockProducts} />
      </div>
    </div>
  );
}
