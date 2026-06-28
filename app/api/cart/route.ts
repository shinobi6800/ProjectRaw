import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserId } from "@/lib/supabase/admin";

interface CartItem {
    id: string;
    user_id: string;
    product_id: string;
    size: string;
    color_id: string;
    quantity: number;
    created_at: string;
    products: {
        name: string;
        price: number;
        images: string[];
    } | null;
    colors: {
        name: string;
    } | null;
}

interface PostBody {
  product_id: string;
  size: string;
  color_id: string;
  quantity: number;
}

// GET user's cart
export async function GET() {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createClient();
    const { data: cart, error } = await supabase
      .from("cart")
      .select(
        `
        *,
        products (name, price, images),
        colors (name)
      `,
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    console.log(cart);

    if (error) throw error;

    const formattedCart = (cart as CartItem[] || []).map((item) => ({
      ...item,
      product_name: item.products?.name,
      price: item.products?.price,
      color_id: item.color_id,
      color_name: item.colors?.name,
      images: item.products?.images ?? [],
    }));

    return NextResponse.json(formattedCart);
  } catch (error) {
    console.error("GET cart error:", error);
    return NextResponse.json(
      { error: "Failed to fetch cart" },
      { status: 500 },
    );
  }
}

// POST add to cart
export async function POST(request: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createClient();
    const body: PostBody = await request.json();
    const { product_id, size, color_id, quantity } = body;

    if (!product_id || !size || !color_id || !quantity) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Check if already in cart
    const { data: existing } = await supabase
      .from("cart")
      .select("id, quantity")
      .eq("user_id", userId)
      .eq("product_id", product_id)
      .eq("size", size)
      .eq("color_id", color_id)
      .single();

    let result;
    if (existing) {
      // Update existing cart item
      const { data: updated, error: updateError } = await supabase
        .from("cart")
        .update({ quantity: existing.quantity + quantity })
        .eq("id", existing.id)
        .select()
        .single();

      if (updateError) throw updateError;
      result = updated;
    } else {
      // Insert new cart item
      const { data: inserted, error: insertError } = await supabase
        .from("cart")
        .insert([{ user_id: userId, product_id, size, color_id, quantity }])
        .select()
        .single();

      if (insertError) throw insertError;
      result = inserted;
    }

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("POST cart error:", error);
    return NextResponse.json(
      { error: "Failed to add to cart" },
      { status: 500 },
    );
  }
}