import { NextResponse } from "next/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { requireAdmin } from "@/lib/supabase/admin"

export async function GET() {
  try {
    await requireAdmin()

    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    )

    const { data, error } = await supabaseAdmin
      .from("users")
      .select(`id, username, email, "phone_number", "Location", region, is_admin, created_at`)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Admin users select error:", {
        message: (error as any)?.message,
        details: (error as any)?.details,
        code: (error as any)?.code,
      })
      return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
    }

    return NextResponse.json(data ?? [])
  } catch (e: any) {
    if (e?.message === "Admin access required") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    console.error("GET admin users error:", e)
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
}
