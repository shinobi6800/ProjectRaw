import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/supabase/admin"

// GET all colors
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: colors, error } = await supabase
      .from("colors")
      .select("*")
      .order("name", { ascending: true })

    if (error) throw error
    return NextResponse.json(colors || [])
  } catch (error) {
    console.error("GET colors error:", error)
    return NextResponse.json({ error: "Failed to fetch colors" }, { status: 500 })
  }
}

// POST create color
export async function POST(request: NextRequest) {
  try {
    await requireAdmin()
    const supabase = await createClient()
    const body = await request.json()
    const { name, hex_code } = body

    if (!name) {
      return NextResponse.json({ error: "Color name is required" }, { status: 400 })
    }

    const { data: color, error } = await supabase
      .from("colors")
      .insert([{ name, hex_code: hex_code || null }])
      .select()
      .single()

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ error: "Color already exists" }, { status: 409 })
      }
      throw error
    }

    return NextResponse.json(color, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === "Admin access required") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    console.error("POST color error:", error)
    return NextResponse.json({ error: "Failed to create color" }, { status: 500 })
  }
}
