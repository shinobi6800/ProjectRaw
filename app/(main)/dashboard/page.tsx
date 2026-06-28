"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import ProductsManager from "@/app/(main)/dashboard/components/products-manager"
import StockManager from "@/app/(main)/dashboard/components/stock-manager"
import CategoriesManager from "@/app/(main)/dashboard/components/categories-manager"
import ColorsManager from "@/app/(main)/dashboard/components/colors-manager"
import TransactionsManager from "@/app/(main)/dashboard/components/transactions-manager"
import AnalyticsDashboard from "@/app/(main)/dashboard/components/analytics-dashboard"
import OrdersManager from "@/app/(main)/dashboard/components/orders-manager"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

        <Tabs defaultValue="analytics" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="management">Management</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="analytics">
            <AnalyticsDashboard />
          </TabsContent>

          <TabsContent value="management">
            <Tabs defaultValue="products" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-6">
                <TabsTrigger value="products">Products</TabsTrigger>
                <TabsTrigger value="stock">Stock</TabsTrigger>
                <TabsTrigger value="categories">Categories</TabsTrigger>
                <TabsTrigger value="colors">Colors</TabsTrigger>
              </TabsList>

              <TabsContent value="products">
                <ProductsManager />
              </TabsContent>
              <TabsContent value="stock">
                <StockManager />
              </TabsContent>
              <TabsContent value="categories">
                <CategoriesManager />
              </TabsContent>
              <TabsContent value="colors">
                <ColorsManager />
              </TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent value="transactions">
            <TransactionsManager />
          </TabsContent>

          <TabsContent value="orders">
            <OrdersManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
