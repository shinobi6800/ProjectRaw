import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: Ctx) {
  const supabase = await createClient()
  const { id } = await params

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  const supabase = await createClient()
  const { id } = await params

  const body = await request.json()
  const name = body?.name

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Name is required" }, { status: 400 })
  }

  const { error } = await supabase
    .from("categories")
    .update({ name })
    .eq("id", id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ message: "Category updated successfully" })
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const supabase = await createClient()
  const { id } = await params

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ message: "Category deleted successfully" })
}
