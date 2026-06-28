import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";

interface Product {
  id: string;
  name: string;
  price: number;
  is_active: boolean;
  category_names: string[] | null;
  created_at: string;
  description: string;
  images: string[];
}

interface PostBody {
  name: string;
  description?: string;
  price: number;
  images?: string[];
  categoryIds?: string[];
}

// ---- helpers ----
function isHttpUrl(v: string) {
  return v.startsWith("http://") || v.startsWith("https://");
}

/**
 * If client sent a full Supabase public URL, convert to a storage path.
 * Example:
 *  https://.../storage/v1/object/public/product-images/products/public/2.png
 *  -> products/public/2.png
 *
 * If client sent a path already, keep it.
 */
function normalizeImageToPath(img: string) {
  if (!img) return null;

  if (!isHttpUrl(img)) return img; // already a path

  const marker = "/storage/v1/object/public/";
  const idx = img.indexOf(marker);
  if (idx === -1) return img; // unknown url, keep as-is

  // everything after marker is: BUCKET/PATH...
  const after = img.slice(idx + marker.length); // e.g. product-images/products/public/2.png
  const slash = after.indexOf("/");
  if (slash === -1) return img;

  // remove bucket name, keep only PATH
  return after.slice(slash + 1); // e.g. products/public/2.png
}

/**
 * Convert path -> public URL (bucket is product-images).
 * If it's already a URL, return it as-is.
 */
function toPublicUrl(supabase: any, img: string) {
  if (!img) return null;
  if (isHttpUrl(img)) return img;

  return supabase.storage.from("product-images").getPublicUrl(img).data.publicUrl;
}

// GET all products
export async function GET() {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (productsError) throw productsError;

    const productsWithCategories = await Promise.all(
      (products || []).map(async (product: Product) => {
        const { data: categories } = await supabase
          .from("product_categories")
          .select("category_id, categories(name)")
          .eq("product_id", product.id);

        // ✅ normalize images for output (always return usable URLs)
        const safeImages = Array.isArray(product.images) ? product.images : [];
        const imageUrls = safeImages
          .map((img) => toPublicUrl(supabase, img))
          .filter(Boolean);

        return {
          ...product,
          images: imageUrls, // ✅ now frontend gets clean URLs
          category_ids: categories?.map((c: { category_id: string }) => c.category_id) || [],
          category_names:
            categories
              ?.map((c: { categories: { name: string } | { name: string }[] | null }) => {
                const cat = c.categories;
                return Array.isArray(cat) ? cat[0]?.name : (cat as { name: string } | null)?.name;
              })
              .filter(Boolean) || [],
        };
      }),
    );

    return NextResponse.json(productsWithCategories);
  } catch (error) {
    if (error instanceof Error && error.message === "Admin access required") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET products error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

// POST create product
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const body: PostBody = await request.json();
    const { name, description, price, images, categoryIds } = body;

    if (!name || !price) {
      return NextResponse.json({ error: "Name and price are required" }, { status: 400 });
    }

    // ✅ normalize incoming images to STORAGE PATHS
    const normalizedImages =
      (images || [])
        .map(normalizeImageToPath)
        .filter((x): x is string => typeof x === "string" && x.length > 0);

    const { data: product, error: productError } = await supabase
      .from("products")
      .insert([
        {
          name,
          description: description || "",
          price: parseFloat(price.toString()),
          images: normalizedImages, // ✅ store paths (preferred)
        },
      ])
      .select()
      .single();

    if (productError) throw productError;

    if (categoryIds && categoryIds.length > 0 && product) {
      const categoryInserts = categoryIds.map((categoryId: string) => ({
        product_id: product.id,
        category_id: categoryId,
      }));

      const { error: categoryError } = await supabase.from("product_categories").insert(categoryInserts);
      if (categoryError) throw categoryError;
    }

    // ✅ return product with URLs (nice UX)
    const safeImages = Array.isArray(product.images) ? product.images : [];
    const imageUrls = safeImages.map((img: string) => toPublicUrl(supabase, img)).filter(Boolean);

    return NextResponse.json({ ...product, images: imageUrls }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Admin access required") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST product error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
