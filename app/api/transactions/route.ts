import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getCurrentUserId } from "@/lib/supabase/admin"

// POST create transaction (checkout)
export async function POST(request: NextRequest) {
  try {
    const userId = await getCurrentUserId()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()
    const body = await request.json()
    const { items, paystack_id } = body

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "No items to purchase" }, { status: 400 })
    }

    const transactions = []
    for (const item of items) {
      const { product_id, size, color_id, quantity, unit_price } = item
      const total_price = unit_price * quantity

      // Create transaction
      const { data: transaction, error: transactionError } = await supabase
        .from("transactions")
        .insert([
          {
            user_id: userId,
            product_id,
            size,
            color_id,
            quantity,
            unit_price,
            total_price,
            paystack_id: paystack_id || null,
          },
        ])
        .select()
        .single()

      if (transactionError) throw transactionError

      // Update stock
      const { error: stockError } = await supabase.rpc("decrement_stock", {
        p_product_id: product_id,
        p_size: size,
        p_color_id: color_id,
        p_quantity: quantity,
      })

      // If RPC doesn't exist, use direct update
      if (stockError) {
        const { data: currentStock } = await supabase
          .from("stock")
          .select("quantity")
          .eq("product_id", product_id)
          .eq("size", size)
          .eq("color_id", color_id)
          .single()

        if (currentStock && currentStock.quantity >= quantity) {
          await supabase
            .from("stock")
            .update({ quantity: currentStock.quantity - quantity })
            .eq("product_id", product_id)
            .eq("size", size)
            .eq("color_id", color_id)
        } else {
          throw new Error("Insufficient stock")
        }
      }

      transactions.push(transaction)
    }

    // Clear cart
    await supabase.from("cart").delete().eq("user_id", userId)

    return NextResponse.json({ transactions, message: "Purchase successful" }, { status: 201 })
  } catch (error) {
    console.error("POST transaction error:", error)
    return NextResponse.json({ error: (error as Error).message || "Failed to create transaction" }, { status: 500 })
  }
}


interface Transaction {
    id: string;
    user_id: string;
    product_id: string;
    size: string;
    color_id: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    paystack_id: string | null;
    created_at: string;
    products: {
        name: string;
    } | null;
    colors: {
        name: string;
    } | null;
}

// GET user transactions
export async function GET() {
  try {
    const userId = await getCurrentUserId()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()
    const { data: transactions, error } = await supabase
      .from("transactions")
      .select(`
        *,
        products (name),
        colors (name)
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })

    if (error) throw error

    const formattedTransactions = (transactions || []).map((t: Transaction) => ({
      ...t,
      product_name: t.products?.name,
      color_name: t.colors?.name,
    }))

    return NextResponse.json(formattedTransactions)
  } catch (error) {
    console.error("GET transactions error:", error)
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 })
  }
}
