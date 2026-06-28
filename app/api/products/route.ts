import { NextResponse } from "next/server";
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export const revalidate = 60;
import { createClient } from "@/lib/supabase/server";

// GET all active products for public display
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (productsError) throw productsError;

    // Get categories for each product
    const productsWithCategories = await Promise.all(
      (products || []).map(async (product) => {
        const { data: categories } = await supabase
          .from("product_categories")
          .select("category_id, categories(name)")
          .eq("product_id", product.id);

        return {
          ...product,
          category_ids: categories?.map((c) => c.category_id) || [],
          category_names:
            categories
              ?.map((c) => {
                const cat = c.categories
                return Array.isArray(cat) ? cat[0]?.name : (cat as { name: string } | null)?.name
              })
              .filter(Boolean) || [],
        };
      }),
    );

    return NextResponse.json(productsWithCategories);
  } catch (error) {
    console.error("GET products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 },
    );
  }
}
