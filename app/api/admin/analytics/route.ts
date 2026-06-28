import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin";

// ---------- helpers ----------
function asArray<T>(v: T | T[] | null | undefined): T[] {
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

function num(v: unknown): number {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? "0"));
  return Number.isFinite(n) ? n : 0;
}

// ---------- types (loose but safe with Supabase embeds) ----------
type MonthTransaction = { total_price: number | string };

type CartRow = { user_id: string };

type TransactionRow = {
  product_id: string;
  quantity: number;
  // embed can be object or array depending on relationship + select syntax
  products?: { name?: string } | { name?: string }[] | null;
};

type CartItemRow = {
  product_id: string;
  products?: { name?: string } | { name?: string }[] | null;
};

type SizeRow = { size: string };

type TransactionColorRow = {
  color_id: string;
  colors?: { name?: string } | { name?: string }[] | null;
};

type TransactionProductRow = {
  product_id: string;
  products?:
    | {
        product_categories?: {
          categories?: { name?: string } | { name?: string }[] | null;
        } | {
          categories?: { name?: string } | { name?: string }[] | null;
        }[] | null;
      }
    | {
        product_categories?: {
          categories?: { name?: string } | { name?: string }[] | null;
        } | {
          categories?: { name?: string } | { name?: string }[] | null;
        }[] | null;
      }[]
    | null;
};

type PriceRow = { unit_price: number | string; quantity: number };

type RecentTransactionRow = {
  id: string;
  user_id: string;
  product_id: string;
  size: string;
  color_id: string;
  quantity: number;
  unit_price: number | string;
  total_price: number | string;
  paystack_id: string | null;
  created_at: string;
  products?: { name?: string } | null;
  users?: { email?: string } | null;
  colors?: { name?: string } | null;
};

// GET analytics data
export async function GET() {
  try {
    await requireAdmin();
    const supabase = await createClient();

    // Get current month start
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    // Total purchases (this month)
    const { data: monthTransactions, error: transactionsError } = await supabase
      .from("transactions")
      .select("total_price")
      .gte("created_at", monthStart);

    if (transactionsError) throw transactionsError;

    const monthTx = (monthTransactions ?? []) as MonthTransaction[];

    const totalPurchases = {
      count: monthTx.length,
      revenue: monthTx.reduce((sum, t) => sum + num(t.total_price), 0),
    };

    // Total purchases (all time)
    const { count: allTimeCount, error: allTimeErr } = await supabase
      .from("transactions")
      .select("*", { count: "exact", head: true });

    if (allTimeErr) throw allTimeErr;

    // Total cart additions
    const { data: cartData, count: cartCount, error: cartErr } = await supabase
      .from("cart")
      .select("user_id", { count: "exact" });

    if (cartErr) throw cartErr;

    const cartRows = (cartData ?? []) as CartRow[];
    const uniqueUsers = new Set(cartRows.map((c) => c.user_id)).size;

    const cartStats = {
      total_items: cartCount || 0,
      unique_users: uniqueUsers,
    };

    // Top products by purchases
    const { data: allTransactions, error: allTxErr } = await supabase
      .from("transactions")
      .select("product_id, quantity, products(name)");

    if (allTxErr) throw allTxErr;

    const txRows = (allTransactions ?? []) as TransactionRow[];

    const productPurchaseMap = new Map<
      string,
      { id: string; name: string; count: number; quantity: number }
    >();

    txRows.forEach((t) => {
      const productId = t.product_id;

      const prodEmbed = t.products ?? null;
      const prod = asArray(prodEmbed)[0];
      const productName = prod?.name || "Unknown";

      const existing =
        productPurchaseMap.get(productId) || {
          id: productId,
          name: productName,
          count: 0,
          quantity: 0,
        };

      productPurchaseMap.set(productId, {
        ...existing,
        name: existing.name || productName,
        count: existing.count + 1,
        quantity: existing.quantity + (t.quantity || 0),
      });
    });

    const topProductsPurchases = Array.from(productPurchaseMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((p) => ({
        id: p.id,
        name: p.name,
        purchase_count: p.count,
        total_quantity: p.quantity,
      }));

    // Top products by cart additions
    const { data: cartItems, error: cartItemsErr } = await supabase
      .from("cart")
      .select("product_id, products(name)");

    if (cartItemsErr) throw cartItemsErr;

    const cartItemRows = (cartItems ?? []) as CartItemRow[];

    const productCartMap = new Map<string, { id: string; name: string; count: number }>();

    cartItemRows.forEach((c) => {
      const productId = c.product_id;

      const prodEmbed = c.products ?? null;
      const prod = asArray(prodEmbed)[0];
      const productName = prod?.name || "Unknown";

      const existing = productCartMap.get(productId) || { id: productId, name: productName, count: 0 };
      productCartMap.set(productId, { ...existing, name: existing.name || productName, count: existing.count + 1 });
    });

    const topProductsCart = Array.from(productCartMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((p) => ({
        id: p.id,
        name: p.name,
        cart_count: p.count,
      }));

    // Most demanded sizes
    const { data: sizeData, error: sizeErr } = await supabase.from("transactions").select("size");
    if (sizeErr) throw sizeErr;

    const sizeRows = (sizeData ?? []) as SizeRow[];
    const sizeMap = new Map<string, number>();

    sizeRows.forEach((t) => {
      if (!t.size) return;
      sizeMap.set(t.size, (sizeMap.get(t.size) || 0) + 1);
    });

    const topSizes = Array.from(sizeMap.entries())
      .map(([size, count]) => ({ size, count }))
      .sort((a, b) => b.count - a.count);

    // Most demanded colors
    const { data: transactionColors, error: colorErr } = await supabase
      .from("transactions")
      .select("color_id, colors(name)");

    if (colorErr) throw colorErr;

    const colorRows = (transactionColors ?? []) as TransactionColorRow[];
    const colorMap = new Map<string, { name: string; count: number }>();

    colorRows.forEach((t) => {
      const colorId = t.color_id || "Unknown";
      const colEmbed = t.colors ?? null;
      const col = asArray(colEmbed)[0];
      const colorName = col?.name || "Unknown";

      const existing = colorMap.get(colorId);
      colorMap.set(colorId, { name: colorName, count: (existing?.count || 0) + 1 });
    });

    const topColors = Array.from(colorMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((c) => ({ name: c.name, count: c.count }));

    // Most demanded categories
    const { data: transactionProducts, error: catErr } = await supabase
      .from("transactions")
      .select("product_id, products!inner(product_categories(categories(name)))");

    if (catErr) throw catErr;

    const tpRows = (transactionProducts ?? []) as TransactionProductRow[];
    const categoryMap = new Map<string, number>();

    tpRows.forEach((tp) => {
      const products = asArray(tp.products);

      products.forEach((p) => {
        const pcs = asArray(p?.product_categories as any);

        pcs.forEach((pc: any) => {
          const cats = asArray(pc?.categories);
          cats.forEach((cat: any) => {
            const name = cat?.name;
            if (name) categoryMap.set(name, (categoryMap.get(name) || 0) + 1);
          });
        });
      });
    });

    const topCategories = Array.from(categoryMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Price range analysis
    const { data: priceData, error: priceErr } = await supabase
      .from("transactions")
      .select("unit_price, quantity");

    if (priceErr) throw priceErr;

    const priceRows = (priceData ?? []) as PriceRow[];

    const priceRangeMap = new Map<string, { count: number; total_quantity: number }>();

    priceRows.forEach((t) => {
      const price = num(t.unit_price);
      let range = "Over $200";
      if (price < 50) range = "Under $50";
      else if (price < 100) range = "$50-$100";
      else if (price < 200) range = "$100-$200";

      const existing = priceRangeMap.get(range) || { count: 0, total_quantity: 0 };
      priceRangeMap.set(range, {
        count: existing.count + 1,
        total_quantity: existing.total_quantity + (t.quantity || 0),
      });
    });

    const priceRanges = Array.from(priceRangeMap.entries()).map(([price_range, data]) => ({
      price_range,
      ...data,
    }));

    // Recent transactions
    const { data: recentTransactionsData, error: recentErr } = await supabase
      .from("transactions")
      .select("*, products(name), users(email), colors(name)")
      .order("created_at", { ascending: false })
      .limit(20);

    if (recentErr) throw recentErr;

    const recentRows = (recentTransactionsData ?? []) as RecentTransactionRow[];

    const recentTransactions =
      recentRows.map((t) => ({
        ...t,
        product_name: t.products?.name ?? null,
        email: t.users?.email ?? null,
        color_name: t.colors?.name ?? null,
      })) || [];

    return NextResponse.json({
      totalPurchases: {
        ...totalPurchases,
        allTimeCount: allTimeCount || 0,
      },
      cartStats,
      topProductsPurchases,
      topProductsCart,
      topSizes,
      topColors,
      topCategories,
      priceRanges,
      recentTransactions,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Admin access required") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET analytics error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
