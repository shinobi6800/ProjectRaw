import { type NextRequest, NextResponse } from "next/server"

export const revalidate = 30;
import { createClient } from "@/lib/supabase/server"

interface StockItem {
    id: string;
    product_id: string;
    size: string;
    color_id: string;
    quantity: number;
    created_at: string;
    colors: { name: string; hex_code: string | null } | null;
}

// GET stock for a specific product
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const { data: stock, error } = await supabase
      .from("stock")
      .select(`
        *,
        colors (name, hex_code)
      `)
      .eq("product_id", id)
      .gt("quantity", 0)
      .order("size", { ascending: true })

    if (error) throw error

    const formattedStock = (stock || []).map((item: StockItem) => ({
      ...item,
      color_name: item.colors?.name,
      hex_code: item.colors?.hex_code,
    }))

    return NextResponse.json(formattedStock)
  } catch (error) {
    console.error("GET stock error:", error)
    return NextResponse.json({ error: "Failed to fetch stock" }, { status: 500 })
  }
}
