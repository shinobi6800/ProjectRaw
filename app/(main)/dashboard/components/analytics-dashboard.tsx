"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface AnalyticsData {
  totalPurchases: {
    count: number;
    revenue: number;
    allTimeCount: number;
  };
  cartStats: {
    total_items: number;
    unique_users: number;
  };
  topProductsPurchases: Array<{
    id: string;
    name: string;
    purchase_count: number;
    total_quantity: number;
  }>;
  topProductsCart: Array<{
    id: string;
    name: string;
    cart_count: number;
  }>;
  topSizes: Array<{
    size: string;
    count: number;
  }>;
  topColors: Array<{
    name: string;
    count: number;
  }>;
  topCategories: Array<{
    name: string;
    count: number;
  }>;
  priceRanges: Array<{
    price_range: string;
    count: number;
    total_quantity: number;
  }>;
}

export default function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch("/api/admin/analytics");
      if (response.ok) {
        const analyticsData = await response.json();
        setData(analyticsData);
      }
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  if (!data) {
    return <div className="text-center py-8">Failed to load analytics</div>;
  }

  // Calculate profit (assuming no cost data, so profit = revenue for now)
  const monthlyProfit = data.totalPurchases.revenue;
  const monthlySales = data.totalPurchases.count;

  return (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6 bg-gray-900 border-gray-800">
          <div className="text-sm text-gray-400 mb-2">Monthly Revenue</div>
          <div className="text-3xl font-bold">GHC{monthlyProfit.toFixed(2)}</div>
        </Card>
        <Card className="p-6 bg-gray-900 border-gray-800">
          <div className="text-sm text-gray-400 mb-2">Monthly Sales</div>
          <div className="text-3xl font-bold">{monthlySales}</div>
        </Card>
        <Card className="p-6 bg-gray-900 border-gray-800">
          <div className="text-sm text-gray-400 mb-2">Total Cart Items</div>
          <div className="text-3xl font-bold">{data.cartStats.total_items}</div>
        </Card>
        <Card className="p-6 bg-gray-900 border-gray-800">
          <div className="text-sm text-gray-400 mb-2">Unique Cart Users</div>
          <div className="text-3xl font-bold">{data.cartStats.unique_users}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products by Purchases */}
        <Card className="p-6 bg-gray-900 border-gray-800">
          <h2 className="text-2xl font-bold mb-4">Top Products by Purchases</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Purchases</TableHead>
                <TableHead>Total Qty</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.topProductsPurchases.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    No data available
                  </TableCell>
                </TableRow>
              ) : (
                data.topProductsPurchases.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>{product.name}</TableCell>
                    <TableCell>{product.purchase_count}</TableCell>
                    <TableCell>{product.total_quantity}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>

        {/* Top Products by Cart Additions */}
        <Card className="p-6 bg-gray-900 border-gray-800">
          <h2 className="text-2xl font-bold mb-4">Top Products by Cart Additions</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Cart Count</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.topProductsCart.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} className="text-center">
                    No data available
                  </TableCell>
                </TableRow>
              ) : (
                data.topProductsCart.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>{product.name}</TableCell>
                    <TableCell>{product.cart_count}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Categories */}
        <Card className="p-6 bg-gray-900 border-gray-800">
          <h2 className="text-2xl font-bold mb-4">Popular Categories</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Count</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.topCategories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} className="text-center">
                    No data available
                  </TableCell>
                </TableRow>
              ) : (
                data.topCategories.map((category, index) => (
                  <TableRow key={index}>
                    <TableCell>{category.name}</TableCell>
                    <TableCell>{category.count}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>

        {/* Popular Colors */}
        <Card className="p-6 bg-gray-900 border-gray-800">
          <h2 className="text-2xl font-bold mb-4">Popular Colors</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Color</TableHead>
                <TableHead>Count</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.topColors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} className="text-center">
                    No data available
                  </TableCell>
                </TableRow>
              ) : (
                data.topColors.map((color, index) => (
                  <TableRow key={index}>
                    <TableCell>{color.name}</TableCell>
                    <TableCell>{color.count}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Sizes */}
        <Card className="p-6 bg-gray-900 border-gray-800">
          <h2 className="text-2xl font-bold mb-4">Popular Sizes</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Size</TableHead>
                <TableHead>Count</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.topSizes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} className="text-center">
                    No data available
                  </TableCell>
                </TableRow>
              ) : (
                data.topSizes.map((size) => (
                  <TableRow key={size.size}>
                    <TableCell>{size.size}</TableCell>
                    <TableCell>{size.count}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>

        {/* Price Range Analysis */}
        <Card className="p-6 bg-gray-900 border-gray-800">
          <h2 className="text-2xl font-bold mb-4">Sales by Price Range</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Price Range</TableHead>
                <TableHead>Count</TableHead>
                <TableHead>Total Qty</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.priceRanges.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    No data available
                  </TableCell>
                </TableRow>
              ) : (
                data.priceRanges.map((range, index) => (
                  <TableRow key={index}>
                    <TableCell>{range.price_range}</TableCell>
                    <TableCell>{range.count}</TableCell>
                    <TableCell>{range.total_quantity}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}

