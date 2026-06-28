import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference")
  if (!reference) return NextResponse.json({ error: "No reference" }, { status: 400 })

  // verify with Paystack
  const psRes = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
  })
  const psData = await psRes.json()

  if (!psData.status || psData.data.status !== "success") {
    return NextResponse.json({ error: "Payment not successful" }, { status: 400 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const amountPaid = psData.data.amount / 100
  const paystackId = psData.data.id.toString()

  // fetch cart
  const { data: cartItems } = await supabase
    .from("cart")
    .select("product_id, size, color_id, quantity, products(price)")
    .eq("user_id", user.id)

  if (!cartItems || cartItems.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 })
  }

  // create order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      amount_paid: amountPaid,
      delivery_fee: 0,
      reference,
      paystack_id: paystackId,
      status: "in_progress",
      expected_delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        .toISOString().split("T")[0],
    })
    .select("id")
    .single()

  if (orderError || !order) {
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
  }

  // insert order_items + transactions + decrement stock
  for (const item of cartItems as any[]) {
    const unitPrice = item.products.price

    await supabase.from("order_items").insert({
      order_id: order.id,
      product_id: item.product_id,
      size: item.size,
      color_id: item.color_id,
      quantity: item.quantity,
      unit_price: unitPrice,
    })

    await supabase.from("transactions").insert({
      user_id: user.id,
      product_id: item.product_id,
      size: item.size,
      color_id: item.color_id,
      quantity: item.quantity,
      unit_price: unitPrice,
      total_price: unitPrice * item.quantity,
      paystack_id: paystackId,
      processed: true,
    })

    // decrement stock
    const { data: currentStock } = await supabase
      .from("stock")
      .select("quantity")
      .eq("product_id", item.product_id)
      .eq("size", item.size)
      .eq("color_id", item.color_id)
      .single()

    if (currentStock && currentStock.quantity >= item.quantity) {
      await supabase
        .from("stock")
        .update({ quantity: currentStock.quantity - item.quantity })
        .eq("product_id", item.product_id)
        .eq("size", item.size)
        .eq("color_id", item.color_id)
    }
  }

  // clear cart
  await supabase.from("cart").delete().eq("user_id", user.id)

  return NextResponse.json({ success: true, order_id: order.id })
}