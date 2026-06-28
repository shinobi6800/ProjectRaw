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
      .from("orders")
      .select(`
        id,
        status,
        created_at,
        expected_delivery_date,
        amount_paid,
        delivery_fee,
        paystack_id,
        reference,
        users (
          username,
          email,
          phone_number,
          region,
          town,
          Location
        ),
        order_items (
          id,
          quantity,
          unit_price,
          size,
          colors ( name ),
          products ( name )
        )
      `)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("GET admin orders error:", {
        message: (error as any)?.message,
        code: (error as any)?.code,
        details: (error as any)?.details,
      })
      return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 })
    }

    return NextResponse.json(data ?? [])
  } catch (e: any) {
    if (e?.message === "Admin access required") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    console.error("GET /api/admin/orders error:", e)
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 })
  }
}