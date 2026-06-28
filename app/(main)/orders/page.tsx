import Link from "next/link"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"

type OrderRow = {
  id: string
  status: string
  amount_paid: number | null
  delivery_fee: number | null
  created_at: string | null
  expected_delivery_date: string | null
}

function getStatusMeta(status: string) {
  const s = (status || "").toLowerCase()
  if (s === "delivered")
    return { label: "Delivered", dot: "bg-green-500", variant: "default" as const }
  if (s === "failed_refund" || s === "failed")
    return { label: "Failed / Refund", dot: "bg-red-500", variant: "destructive" as const }
  return { label: "In Progress", dot: "bg-yellow-500", variant: "secondary" as const }
}

function fmtDate(d: string | null) {
  if (!d) return "—"
  return new Date(d).toLocaleDateString()
}

export default async function OrdersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-6">
        <Card className="rounded-2xl">
          <CardHeader><CardTitle className="text-xl">Customer Orders</CardTitle></CardHeader>
          <CardContent className="text-muted-foreground">
            Please log in to view your orders.
          </CardContent>
        </Card>
      </div>
    )
  }

  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, status, amount_paid, delivery_fee, created_at, expected_delivery_date")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (error) console.error("Fetch orders error:", error)

  const userOrders: OrderRow[] = (orders as OrderRow[]) ?? []

  return (
    <div className="container mx-auto px-4 py-6">
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-xl">Customer Orders</CardTitle>
        </CardHeader>

        <CardContent>
          {userOrders.length === 0 ? (
            <div className="text-muted-foreground py-10 text-center">
              You haven't placed any orders yet.
            </div>
          ) : (
            <>
              {/* DESKTOP */}
              <div className="hidden md:block rounded-xl border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Delivery Fee</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userOrders.map((order) => {
                      const meta = getStatusMeta(order.status)
                      return (
                        <TableRow key={order.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                              <Badge variant={meta.variant}>{meta.label}</Badge>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-xs">{order.id}</TableCell>
                          <TableCell>GHS {order.amount_paid ?? 0}</TableCell>
                          <TableCell>GHS {order.delivery_fee ?? 0}</TableCell>
                          <TableCell>{fmtDate(order.created_at)}</TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" variant="secondary" asChild>
                              <Link href={`/orders/${order.id}`}>View</Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* MOBILE */}
              <div className="md:hidden space-y-4">
                {userOrders.map((order) => {
                  const meta = getStatusMeta(order.status)
                  return (
                    <div key={order.id} className="rounded-xl border p-4 space-y-3 shadow-sm">
                      <div className="flex justify-between items-center gap-3">
                        <span className="font-mono text-xs break-all">{order.id}</span>
                        <div className="flex items-center gap-2">
                          <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                        </div>
                      </div>
                      <div className="text-sm space-y-1 text-muted-foreground">
                        <p><span className="font-medium text-foreground">Amount:</span> GHS {order.amount_paid ?? 0}</p>
                        <p><span className="font-medium text-foreground">Delivery:</span> GHS {order.delivery_fee ?? 0}</p>
                        <p><span className="font-medium text-foreground">Bought:</span> {fmtDate(order.created_at)}</p>
                        <p>
                          <span className="font-medium text-foreground">Expected:</span>{" "}
                          {order.expected_delivery_date ? new Date(order.expected_delivery_date).toLocaleDateString() : "—"}
                        </p>
                      </div>
                      <Button size="sm" className="w-full" asChild>
                        <Link href={`/orders/${order.id}`}>View Order</Link>
                      </Button>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}