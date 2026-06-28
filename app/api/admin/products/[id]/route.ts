import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/supabase/admin"

interface PutBody {
  name?: string;
  description?: string;
  price?: number;
  images?: string[];
  is_active?: boolean;
  categoryIds?: string[];
}

// GET single product
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const supabase = await createClient()
    const { id } = await params

    const { data: product, error: productError } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single()

    if (productError || !product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    // Get categories
    const { data: categories } = await supabase
      .from("product_categories")
      .select("category_id, categories(name)")
      .eq("product_id", id)

    return NextResponse.json({
      ...product,
      category_ids: categories?.map((c: {category_id: string}) => c.category_id) || [],
      category_names: categories?.map((c: {categories: {name: string} | {name: string}[] | null}) => {
        const cat = c.categories
        return Array.isArray(cat) ? cat[0]?.name : (cat as { name: string } | null)?.name
      }).filter(Boolean) || [],
    })
  } catch (error) {
    if (error instanceof Error && error.message === "Admin access required") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    console.error("GET product error:", error)
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 })
  }
}

// PUT update product
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const supabase = await createClient()
    const { id } = await params
    const body: PutBody = await request.json()
    const { name, description, price, images, is_active, categoryIds } = body

    const updates: Record<string, string | number | boolean | string[]> = {}
    if (name !== undefined) updates.name = name
    if (description !== undefined) updates.description = description
    if (price !== undefined) updates.price = parseFloat(price.toString())
    if (images !== undefined) updates.images = images
    if (is_active !== undefined) updates.is_active = is_active

    const { data: product, error: productError } = await supabase
      .from("products")
      .update(updates)
      .eq("id", id)
      .select()
      .single()

    if (productError || !product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    // Update categories if provided
    if (categoryIds !== undefined) {
      // Delete existing categories
      await supabase.from("product_categories").delete().eq("product_id", id)

      // Insert new categories
      if (categoryIds.length > 0) {
        const categoryInserts = categoryIds.map((categoryId: string) => ({
          product_id: id,
          category_id: categoryId,
        }))

        await supabase.from("product_categories").insert(categoryInserts)
      }
    }

    return NextResponse.json(product)
  } catch (error) {
    if (error instanceof Error && error.message === "Admin access required") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    console.error("PUT product error:", error)
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 })
  }
}

// DELETE product
export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const supabase = await createClient()
    const { id } = await params

    const { error } = await supabase.from("products").delete().eq("id", id)

    if (error) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Product deleted successfully" })
  } catch (error) {
    if (error instanceof Error && error.message === "Admin access required") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    console.error("DELETE product error:", error)
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 })
  }
}