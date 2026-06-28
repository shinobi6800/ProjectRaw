import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stock")
    .select(
      `
      id,
      product_id,
      size,
      color_id,
      quantity
    `,
    )
    .eq("id", params.id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  const supabase = await createClient();
  const { product_id, size, color_id, quantity } = await request.json();
  const { error } = await supabase
    .from("stock")
    .update({ product_id, size, color_id, quantity })
    .eq("id", params.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: "Stock updated successfully" });
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } },
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("stock")
    .delete()
    .eq("id", params.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: "Stock deleted successfully" });
}
