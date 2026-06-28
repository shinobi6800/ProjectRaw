import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getCurrentUserId } from "@/lib/supabase/admin"

interface PutBody {
  quantity?: number;
  size?: string;
  color_id?: string;
}

// PUT update cart item
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createClient();
    const body: PutBody = await request.json();
    const { quantity, size, color_id } = body;

    const updates: Record<string, string | number> = {};
    if (quantity !== undefined) {
      if (quantity <= 0) {
        return NextResponse.json({ error: "Quantity must be greater than 0" }, { status: 400 });
      }
      updates.quantity = quantity;
    }
    if (size) updates.size = size;
    if (color_id) updates.color_id = color_id;

    const { data: result, error } = await supabase
      .from("cart")
      .update(updates)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error || !result) {
      return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("PUT cart error:", error);
    return NextResponse.json({ error: "Failed to update cart" }, { status: 500 });
  }
}

// DELETE remove from cart
export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const userId = await getCurrentUserId()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()
    const { error } = await supabase.from("cart").delete().eq("id", id).eq("user_id", userId)

    if (error) {
      return NextResponse.json({ error: "Cart item not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Removed from cart" })
  } catch (error) {
    console.error("DELETE cart error:", error)
    return NextResponse.json({ error: "Failed to remove from cart" }, { status: 500 })
  }
}