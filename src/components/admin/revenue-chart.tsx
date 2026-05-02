'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';

// This is a placeholder component
// In production, you would use Recharts or another charting library
// and fetch real data from the get_revenue_last_30_days RPC function

export function RevenueChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-green-600" />
          Revenue (Last 30 Days)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
          <div className="text-center text-gray-500">
            <TrendingUp className="h-12 w-12 mx-auto mb-2 text-gray-400" />
            <p className="font-medium">Revenue Chart</p>
            <p className="text-sm mt-1">
              Install Recharts library to display revenue trends
            </p>
            <p className="text-xs mt-2 text-gray-400">
              npm install recharts
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
