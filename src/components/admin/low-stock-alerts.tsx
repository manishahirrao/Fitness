import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, AlertTriangle } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  sku: string;
  stock_quantity: number;
  low_stock_threshold: number;
}

interface LowStockAlertsProps {
  products: Product[];
}

export function LowStockAlerts({ products }: LowStockAlertsProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          Low Stock Alerts
        </CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/inventory">
            View All
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>All products are well stocked! 🎉</p>
          </div>
        ) : (
          <div className="space-y-4">
            {products.map((product) => {
              const isOutOfStock = product.stock_quantity === 0;
              const isCritical = product.stock_quantity <= 5;

              return (
                <Link
                  key={product.id}
                  href={`/admin/products/${product.id}`}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {product.name}
                      </p>
                      {isOutOfStock ? (
                        <Badge variant="destructive">Out of Stock</Badge>
                      ) : isCritical ? (
                        <Badge variant="secondary" className="bg-red-100 text-red-800">
                          Critical
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                          Low Stock
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">{product.sku}</p>
                  </div>
                  <div className="text-right ml-4">
                    <p
                      className={`text-sm font-bold ${
                        isOutOfStock
                          ? 'text-red-600'
                          : isCritical
                          ? 'text-orange-600'
                          : 'text-yellow-600'
                      }`}
                    >
                      {product.stock_quantity} units
                    </p>
                    <p className="text-xs text-gray-500">
                      Threshold: {product.low_stock_threshold}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
