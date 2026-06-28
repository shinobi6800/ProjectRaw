"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Table, TableHeader, TableRow, TableHead, TableBody, TableCell,
} from "@/components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Loader2, RefreshCcw } from "lucide-react"

type OrderItem = {
  id: string
  quantity: number
  unit_price: number
  size: string | null
  colors: { name: string } | null
  products: { name: string } | null
}

type OrderRow = {
  id: string
  status: string
  created_at: string | null
  expected_delivery_date: string | null
  amount_paid: number | null
  delivery_fee: number | null
  reference: string | null
  paystack_id: string | null
  // from users join
  users: {
    username: string | null
    email: string | null
    phone_number: string | null
    region: string | null
    town: string | null
    Location: string | null
  } | null
  order_items: OrderItem[]
}

const STATUS_OPTIONS = [
  { value: "delivered",     label: "Delivered",       dot: "bg-green-500",  badge: "default"     as const },
  { value: "in_progress",   label: "In Progress",     dot: "bg-yellow-500", badge: "secondary"   as const },
  { value: "failed_refund", label: "Failed / Refund", dot: "bg-red-500",    badge: "destructive" as const },
] as const

type StatusValue = (typeof STATUS_OPTIONS)[number]["value"]

function fmt(v: unknown) {
  const s = (v ?? "").toString().trim()
  return s.length ? s : "—"
}

function statusMeta(status: string) {
  const s = (status || "").toLowerCase()
  if (s === "delivered")
    return { label: "Delivered", dot: "bg-green-500", badge: "default" as const, value: "delivered" as StatusValue }
  if (s === "failed_refund" || s === "failed" || s.includes("refund"))
    return { label: "Failed / Refund", dot: "bg-red-500", badge: "destructive" as const, value: "failed_refund" as StatusValue }
  return { label: "In Progress", dot: "bg-yellow-500", badge: "secondary" as const, value: "in_progress" as StatusValue }
}

function itemsSummary(items: OrderItem[]) {
  if (!items?.length) return "—"
  return items.map((i) => `${i.products?.name ?? "?"} x${i.quantity}`).join(", ")
}

export default function OrdersManager() {
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<OrderRow[]>([])
  const [q, setQ] = useState("")
  const [saving, setSaving] = useState<Record<string, boolean>>({})

  async function fetchOrders() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed to fetch orders")
      setOrders(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(orderId: string, nextStatus: StatusValue) {
    const prev = orders.find((o) => o.id === orderId)
    const prevStatus = prev?.status ?? "in_progress"

    setOrders((curr) => curr.map((o) => o.id === orderId ? { ...o, status: nextStatus } : o))
    setSaving((s) => ({ ...s, [orderId]: true }))

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setOrders((curr) => curr.map((o) => o.id === orderId ? { ...o, status: prevStatus } : o))
        throw new Error(data?.error || "Failed to update status")
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSaving((s) => { const c = { ...s }; delete c[orderId]; return c })
    }
  }

  useEffect(() => { fetchOrders() }, [])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    if (!query) return orders
    return orders.filter((o) => {
      const productNames = o.order_items?.map((i) => i.products?.name ?? "").join(" ") ?? ""
      return [
        o.id,
        o.reference,
        o.paystack_id,
        o.users?.username,
        o.users?.email,
        o.users?.phone_number,
        o.users?.region,
        o.users?.town,
        o.users?.Location,
        productNames,
      ].filter(Boolean).some((x) => String(x).toLowerCase().includes(query))
    })
  }, [q, orders])

  return (
    <Card className="bg-zinc-900 border-zinc-800 border-[1px] border-solid text-white rounded-2xl">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-xl">Orders</CardTitle>
          <Button variant="outline" size="sm" onClick={fetchOrders} className="border-zinc-700 border-[1px] border-solid">
            <RefreshCcw className="h-4 w-4 mr-2" /> Refresh
          </Button>
        </div>
        <Input
          className="bg-zinc-950 border-zinc-800 border-[1px] border-solid"
          placeholder="Search by user, order id, product, reference..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin" />
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden lg:block rounded-xl border border-zinc-800 border-solid overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-zinc-800">
                    <TableHead className="text-zinc-300">Status</TableHead>
                    <TableHead className="text-zinc-300">Order ID</TableHead>
                    <TableHead className="text-zinc-300">User</TableHead>
                    <TableHead className="text-zinc-300">Location</TableHead>
                    <TableHead className="text-zinc-300">Items</TableHead>
                    <TableHead className="text-zinc-300">Amount</TableHead>
                    <TableHead className="text-zinc-300">Paid Ref</TableHead>
                    <TableHead className="text-zinc-300">Bought</TableHead>
                    <TableHead className="text-zinc-300">Expected</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filtered.map((o) => {
                    const meta = statusMeta(o.status)
                    const isSaving = !!saving[o.id]

                    return (
                      <TableRow key={o.id} className="border-zinc-800">
                        <TableCell className="min-w-[220px]">
                          <div className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                            <Badge variant={meta.badge}>{meta.label}</Badge>
                            <div className="ml-2">
                              <Select
                                value={meta.value}
                                onValueChange={(val) => updateStatus(o.id, val as StatusValue)}
                                disabled={isSaving}
                              >
                                <SelectTrigger className="h-8 w-[170px] bg-zinc-950 border-zinc-800">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {STATUS_OPTIONS.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                      <div className="flex items-center gap-2">
                                        <span className={`h-2.5 w-2.5 rounded-full ${opt.dot}`} />
                                        <span>{opt.label}</span>
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            {isSaving && <Loader2 className="h-4 w-4 animate-spin text-zinc-300 ml-2" />}
                          </div>
                        </TableCell>

                        <TableCell className="font-mono text-xs">{o.id}</TableCell>

                        <TableCell className="max-w-[200px]">
                          <div className="font-medium truncate">{fmt(o.users?.username)}</div>
                          <div className="text-xs text-zinc-400 truncate">{fmt(o.users?.email)}</div>
                          <div className="text-xs text-zinc-400">{fmt(o.users?.phone_number)}</div>
                        </TableCell>

                        <TableCell className="max-w-[180px]">
                          <div className="truncate">{fmt(o.users?.Location)}</div>
                          <div className="text-xs text-zinc-400">{fmt(o.users?.region)}</div>
                        </TableCell>

                        <TableCell className="max-w-[220px]">
                          <div className="text-xs text-zinc-300 truncate">{itemsSummary(o.order_items)}</div>
                          <div className="text-xs text-zinc-500">{o.order_items?.length ?? 0} item(s)</div>
                        </TableCell>

                        <TableCell>
                          <div>GHS {o.amount_paid ?? 0}</div>
                          <div className="text-xs text-zinc-400">Delivery: GHS {o.delivery_fee ?? 0}</div>
                        </TableCell>

                        <TableCell className="text-xs">
                          <div className="font-mono truncate max-w-[180px]">{fmt(o.reference)}</div>
                          <div className="font-mono text-zinc-400 truncate max-w-[180px]">{fmt(o.paystack_id)}</div>
                        </TableCell>

                        <TableCell className="text-sm text-zinc-300">
                          {o.created_at ? new Date(o.created_at).toLocaleString() : "—"}
                        </TableCell>

                        <TableCell className="text-sm text-zinc-300">
                          {o.expected_delivery_date ? new Date(o.expected_delivery_date).toLocaleDateString() : "—"}
                        </TableCell>
                      </TableRow>
                    )
                  })}

                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-10 text-zinc-400">
                        No orders found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* MOBILE CARDS */}
            <div className="lg:hidden space-y-4">
              {filtered.map((o) => {
                const meta = statusMeta(o.status)
                const isSaving = !!saving[o.id]

                return (
                  <div key={o.id} className="rounded-xl border border-zinc-800 border-solid bg-zinc-950 p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="font-mono text-xs break-all">{o.id}</div>
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                        <Badge variant={meta.badge}>{meta.label}</Badge>
                        {isSaving && <Loader2 className="h-4 w-4 animate-spin text-zinc-300" />}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm text-zinc-400">Delivery status</div>
                      <Select
                        value={meta.value}
                        onValueChange={(val) => updateStatus(o.id, val as StatusValue)}
                        disabled={isSaving}
                      >
                        <SelectTrigger className="h-9 w-[190px] bg-zinc-950 border-zinc-800">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              <div className="flex items-center gap-2">
                                <span className={`h-2.5 w-2.5 rounded-full ${opt.dot}`} />
                                <span>{opt.label}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="text-sm">
                      <div className="font-medium">{fmt(o.users?.username)}</div>
                      <div className="text-zinc-400 break-all">{fmt(o.users?.email)}</div>
                      <div className="text-zinc-400">{fmt(o.users?.phone_number)}</div>
                    </div>

                    <div className="text-sm space-y-1">
                      <div><span className="text-zinc-400">Location:</span> {fmt(o.users?.Location)}</div>
                      <div><span className="text-zinc-400">Region:</span> {fmt(o.users?.region)}</div>
                      <div><span className="text-zinc-400">Items:</span> {itemsSummary(o.order_items)}</div>
                      <div><span className="text-zinc-400">Amount:</span> GHS {o.amount_paid ?? 0}</div>
                      <div><span className="text-zinc-400">Delivery:</span> GHS {o.delivery_fee ?? 0}</div>
                      <div className="break-all"><span className="text-zinc-400">Ref:</span> {fmt(o.reference)}</div>
                      <div className="text-zinc-400">Bought: {o.created_at ? new Date(o.created_at).toLocaleString() : "—"}</div>
                      <div className="text-zinc-400">Expected: {o.expected_delivery_date ? new Date(o.expected_delivery_date).toLocaleDateString() : "—"}</div>
                    </div>
                  </div>
                )
              })}

              {filtered.length === 0 && (
                <div className="text-center py-10 text-zinc-400">No orders found.</div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}