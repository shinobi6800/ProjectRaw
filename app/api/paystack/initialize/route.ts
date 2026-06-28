import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase
    .from("users")
    .select("email")
    .eq("id", user.id)
    .single()

  const { amount } = await req.json()

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: profile?.email ?? user.email,
      amount: Math.round(amount * 100), // GHS to pesewas
      currency: "GHS",
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/cart/checkout-success`,
    }),
  })

  const data = await res.json()
  if (!data.status) {
    return NextResponse.json({ error: "Failed to initialize payment" }, { status: 500 })
  }

  return NextResponse.json({
    authorization_url: data.data.authorization_url,
    reference: data.data.reference,
  })
}