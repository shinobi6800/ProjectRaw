"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table"
import { Loader2, RefreshCcw, Shield } from "lucide-react"

type UserRow = {
  id: string
  username: string | null
  email: string | null
  phone_number: string | null
  Location: string | null
  region: string | null
  is_admin: boolean | null
  created_at: string | null
}

function fmt(v: any) {
  const s = (v ?? "").toString().trim()
  return s.length ? s : "—"
}

export default function AdminUsersPage() {
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<UserRow[]>([])
  const [q, setQ] = useState("")

  async function fetchUsers() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed to fetch users")
      setUsers(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    if (!query) return users
    return users.filter((u) =>
      [u.username, u.email, u.id, u.phone_number, u.Location, u.region]
        .filter(Boolean)
        .some((x) => String(x).toLowerCase().includes(query))
    )
  }, [q, users])

  return (
    <div className="container mx-auto px-4 py-6">
      <Card className="rounded-2xl">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-xl">Users</CardTitle>

            <Button variant="outline" size="sm" onClick={fetchUsers}>
              <RefreshCcw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          <Input
            placeholder="Search by username, email, id, phone, location, region..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="animate-spin" />
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden md:block rounded-xl border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Role</TableHead>
                      <TableHead>Username</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Region</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>User ID</TableHead>
                      <TableHead>Created</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {filtered.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>
                          {u.is_admin ? (
                            <Badge className="gap-1">
                              <Shield className="h-3.5 w-3.5" />
                              Admin
                            </Badge>
                          ) : (
                            <Badge variant="secondary">User</Badge>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{fmt(u.username)}</TableCell>
                        <TableCell className="truncate max-w-[220px]">{fmt(u.email)}</TableCell>
                        <TableCell>{fmt(u.phone_number)}</TableCell>
                        <TableCell>{fmt(u.region)}</TableCell>
                        <TableCell className="truncate max-w-[220px]">{fmt(u.location)}</TableCell>
                        <TableCell className="font-mono text-xs">{u.id}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                        </TableCell>
                      </TableRow>
                    ))}

                    {filtered.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                          No users found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* MOBILE CARDS */}
              <div className="md:hidden space-y-4">
                {filtered.map((u) => (
                  <div key={u.id} className="rounded-xl border p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="font-medium">{fmt(u.username)}</div>
                        <div className="text-sm text-muted-foreground break-all">
                          {fmt(u.email)}
                        </div>
                      </div>

                      {u.is_admin ? (
                        <Badge className="gap-1">
                          <Shield className="h-3.5 w-3.5" />
                          Admin
                        </Badge>
                      ) : (
                        <Badge variant="secondary">User</Badge>
                      )}
                    </div>

                    <div className="text-sm space-y-1">
                      <div><span className="text-muted-foreground">Phone:</span> {fmt(u.phone_number)}</div>
                      <div><span className="text-muted-foreground">Region:</span> {fmt(u.region)}</div>
                      <div><span className="text-muted-foreground">Location:</span> {fmt(u.location)}</div>
                      <div className="break-all">
                        <span className="text-muted-foreground">User ID:</span>{" "}
                        <span className="font-mono text-xs">{u.id}</span>
                      </div>
                      <div className="text-muted-foreground">
                        Created: {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                      </div>
                    </div>
                  </div>
                ))}

                {filtered.length === 0 && (
                  <div className="text-center py-10 text-muted-foreground">
                    No users found.
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
