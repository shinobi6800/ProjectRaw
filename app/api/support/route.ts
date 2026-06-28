import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  const { name, email, message } = await req.json()

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 })
  }

  // For now just log it — hook up Resend or Nodemailer later
  console.log("Support message:", { name, email, message })

  return NextResponse.json({ success: true })
}