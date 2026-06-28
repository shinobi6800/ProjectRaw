import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"

type OrderItem = {
  id: string
  quantity: number
  unit_price: number
  size: string | null
  colors: { name: string } | null
  products: { name: string; images: string[] } | null
}

type Order = {
  id: string
  status: string
  amount_paid: number | null
  delivery_fee: number | null
  created_at: string | null
  expected_delivery_date: string | null
  order_items: OrderItem[]
}

function getStatusMeta(status: string) {
  const s = (status || "").toLowerCase()
  if (s === "delivered")
    return { label: "Delivered", dot: "bg-green-500", variant: "default" as const }
  if (s === "failed_refund" || s === "failed")
    return { label: "Failed / Refund", dot: "bg-red-500", variant: "destructive" as const }
  return { label: "In Progress", dot: "bg-yellow-500", variant: "secondary" as const }
}

export default async function OrderDetailsPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) notFound()

  const { data: order, error } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      amount_paid,
      delivery_fee,
      created_at,
      expected_delivery_date,
      order_items (
        id,
        quantity,
        unit_price,
        size,
        colors ( name ),
        products ( name, images )
      )
    `)
    .eq("id", params.id)
    .eq("user_id", user.id)   // ensures users can't view each other's orders
    .single()

  if (error || !order) notFound()

  const meta = getStatusMeta(order.status)

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-3">
            Order Details
            <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
            <Badge variant={meta.variant}>{meta.label}</Badge>
          </h1>
          <p className="text-sm text-muted-foreground font-mono">{order.id}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/orders">Back to Orders</Link>
        </Button>
      </div>

      {/* Summary */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base">Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 text-sm">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date Placed</span>
              <span>{order.created_at ? new Date(order.created_at).toLocaleDateString() : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Expected Delivery</span>
              <span>{order.expected_delivery_date ? new Date(order.expected_delivery_date).toLocaleDateString() : "—"}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Amount Paid</span>
              <span className="font-medium">GHS {order.amount_paid ?? 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery Fee</span>
              <span>GHS {order.delivery_fee ?? 0}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Items */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base">Products in Order</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {order.order_items.length === 0 ? (
            <p className="text-muted-foreground text-sm">No items found.</p>
          ) : (
            order.order_items.map((item) => (
              <div key={item.id} className="rounded-xl border p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">{item.products?.name ?? "Unknown product"}</span>
                  <span>GHS {item.unit_price}</span>
                </div>
                <Separator />
                <div className="text-sm text-muted-foreground">
                  Quantity: {item.quantity}
                  {item.size && <> • Size: {item.size}</>}
                  {item.colors?.name && <> • Color: {item.colors.name}</>}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}