"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"

// ── outside the page component so it never remounts ──────────────────
function FieldWrapper({
  title, description, value, children, fieldKey,
  editField, setEditField, saving, onSave,
}: {
  title: string
  description: string
  value: string | null
  children: React.ReactNode
  fieldKey: string
  editField: string | null
  setEditField: (k: string | null) => void
  saving: boolean
  onSave: (fieldKey: string) => void
}) {
  const isEditing = editField === fieldKey

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-medium">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Badge variant={value ? "secondary" : "outline"}>
          {value ? "Saved" : "Not Added"}
        </Badge>
      </div>

      {!isEditing ? (
        <div className="flex items-center justify-between border rounded-lg p-4">
          <span className="text-sm">{value ?? "Not set"}</span>
          <Button size="sm" variant="secondary" onClick={() => setEditField(fieldKey)}>
            {value ? "Change" : "Add"}
          </Button>
        </div>
      ) : (
        <div className="space-y-3 border rounded-lg p-4">
          {children}
          <div className="flex gap-2">
            <Button size="sm" disabled={saving} onClick={() => onSave(fieldKey)}>
              {saving ? <Loader2 className="animate-spin w-4 h-4" /> : "Save"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setEditField(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
// ─────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const supabase = createClient()

  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [editField, setEditField] = useState<string | null>(null)

  const [username, setUsername] = useState<string | null>(null)
  const [phone, setPhone]       = useState<string | null>(null)
  const [location, setLocation] = useState<string | null>(null)
  const [region, setRegion]     = useState<string | null>(null)

  const regions = [
    "Greater Accra", "Ashanti", "Eastern", "Western", "Central",
    "Northern", "Volta", "Upper East", "Upper West", "Bono",
    "Bono East", "Ahafo", "Western North", "Oti", "Savannah", "North East",
  ]

  useEffect(() => {
    async function fetchUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from("users")
        .select("username, phone_number, Location, region")
        .eq("id", user.id)
        .single()

      console.log("settings fetch →", data, error)

      if (data) {
        setUsername(data.username ?? null)
        setPhone(data.phone_number?.toString() ?? null)
        setLocation(data.Location ?? null)
        setRegion(data.region ?? null)
      }

      setLoading(false)
    }
    fetchUser()
  }, [])

  async function saveField(fieldKey: string) {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setSaving(false); return }

    const value =
      fieldKey === "username"     ? username  :
      fieldKey === "phone_number" ? phone     :
      fieldKey === "Location"     ? location  :
      region

    await supabase
      .from("users")
      .update({ [fieldKey]: value })
      .eq("id", user.id)

    setEditField(null)
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Loader2 className="animate-spin" />
      </div>
    )
  }

  const sharedProps = { editField, setEditField, saving, onSave: saveField }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-xl">Account Settings</CardTitle>
        </CardHeader>

        <CardContent className="space-y-8">

          <FieldWrapper title="Username" description="Your public display name."
            value={username} fieldKey="username" {...sharedProps}>
            <div className="space-y-2">
              <Label>Username</Label>
              <Input value={username ?? ""} onChange={(e) => setUsername(e.target.value)} />
            </div>
          </FieldWrapper>

          <FieldWrapper title="Phone Number" description="Used for delivery updates."
            value={phone} fieldKey="phone_number" {...sharedProps}>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input type="tel" value={phone ?? ""} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </FieldWrapper>

          <FieldWrapper title="Location" description="Your delivery address."
            value={location} fieldKey="Location" {...sharedProps}>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input value={location ?? ""} onChange={(e) => setLocation(e.target.value)} />
            </div>
          </FieldWrapper>

          <FieldWrapper title="Region" description="Select your region."
            value={region} fieldKey="region" {...sharedProps}>
            <div className="space-y-2">
              <Label>Region</Label>
              <Select value={region ?? ""} onValueChange={(val) => setRegion(val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  {regions.map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </FieldWrapper>

        </CardContent>
      </Card>
    </div>
  )
}