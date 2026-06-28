import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/supabase/admin"

interface StockItem {
    id: string;
    product_id: string;
    size: string;
    color_id: string;
    quantity: number;
    created_at: string;
    products: { name: string } | null;
    colors: { name: string; hex_code: string | null } | null;
}

interface PostBody {
  product_id: string;
  size: string;
  color_id: string;
  quantity: number;
}

// GET all stock
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: stock, error } = await supabase
      .from("stock")
      .select(`
        *,
        products (name),
        colors (name, hex_code)
      `)
      .order("created_at", { ascending: false })

    if (error) throw error

    // Transform the data to match the expected format
    const formattedStock = (stock as StockItem[] || []).map((item) => ({
      ...item,
      product_name: item.products?.name,
      color_name: item.colors?.name,
      hex_code: item.colors?.hex_code,
    }))

    return NextResponse.json(formattedStock)
  } catch (error) {
    console.error("GET stock error:", error)
    return NextResponse.json({ error: "Failed to fetch stock" }, { status: 500 })
  }
}

// POST create/update stock
export async function POST(request: NextRequest) {
  try {
    await requireAdmin()
    const supabase = await createClient()
    const body: PostBody = await request.json()
    const { product_id, size, color_id, quantity } = body

    if (!product_id || !size || !color_id) {
      return NextResponse.json({ error: "Product ID, size, and color are required" }, { status: 400 })
    }

    // Check if stock exists
    const { data: existing } = await supabase
      .from("stock")
      .select("id")
      .eq("product_id", product_id)
      .eq("size", size)
      .eq("color_id", color_id)
      .single()

    let result
    if (existing) {
      // Update existing stock
      const { data: updated, error: updateError } = await supabase
        .from("stock")
        .update({ quantity: parseInt(quantity.toString()) })
        .eq("product_id", product_id)
        .eq("size", size)
        .eq("color_id", color_id)
        .select()
        .single()

      if (updateError) throw updateError
      result = updated
    } else {
      // Insert new stock
      const { data: inserted, error: insertError } = await supabase
        .from("stock")
        .insert([{ product_id, size, color_id, quantity: parseInt(quantity.toString()) }])
        .select()
        .single()

      if (insertError) throw insertError
      result = inserted
    }

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === "Admin access required") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    console.error("POST stock error:", error)
    return NextResponse.json({ error: "Failed to update stock" }, { status: 500 })
  }
}