"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import CartItem from "@/components/CartItem";
import { createClient } from "@/lib/supabase/client";

interface CartItemData {
  id: string;
  product_id: string;
  product_name: string;
  price: number;
  color_id: string;
  color_name: string;
  size: string;
  quantity: number;
  images?: string[];
}

export default function CartPage() {
  const router = useRouter();
  const supabase = createClient();
  const [cartItems, setCartItems] = useState<CartItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const fetchCart = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth/login");
        return;
      }

      const response = await fetch("/api/cart");
      if (response.ok) {
        const data = await response.json();
        // Fetch product images
        setCartItems(data);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setLoading(false);
    }
  }, [router, supabase]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

const handleCheckout = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push("/auth/login"); return }

    const res = await fetch("/api/paystack/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: parseFloat(total) }),
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error)

    window.location.href = data.authorization_url
  } catch (error) {
    console.error("Checkout error:", error)
  }
}

  const total = cartItems
    .reduce((sum, item) => sum + parseFloat(item.price.toString()) * item.quantity, 0)
    .toFixed(2);

  const totalPages = Math.max(1, Math.ceil(cartItems.length / pageSize));
  const pageClamped = Math.min(Math.max(1, page), totalPages);
  const start = (pageClamped - 1) * pageSize;
  const end = start + pageSize;
  const paged = cartItems.slice(start, end);

  if (loading) {
    return (
      <main className="container mx-auto p-4 pb-24">
        <div className="text-center py-12">Loading cart...</div>
      </main>
    );
  }

  return (
    <main className="container mx-auto p-4 pb-24">
      <h1 className="text-2xl font-bold mb-6">Your Cart</h1>

      {cartItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
          <p>Your cart is empty</p>
          <Button className="mt-4" onClick={() => router.push("/")}>
            Continue Shopping
          </Button>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 flex flex-col gap-4">
            {paged.map((item) => (
              <CartItem
                key={item.id}
                id={item.id}
                productId={item.product_id}
                title={item.product_name}
                image={
                  item.images && item.images.length > 0
                    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${item.images[0]}`
                    : "/placeholder.png"
                }
                price={parseFloat(item.price.toString())}
                color={item.color_name}
                size={item.size}
                quantity={item.quantity}
                onUpdate={fetchCart}
              />
            ))}
            {cartItems.length > pageSize && (
              <div className="flex items-center justify-center gap-2 mt-2">
                <button
                  className="px-3 py-2 border rounded disabled:opacity-50"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={pageClamped === 1}
                >
                  Prev
                </button>
                <span className="text-sm">
                  Page {pageClamped} of {totalPages}
                </span>
                <button
                  className="px-3 py-2 border rounded disabled:opacity-50"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={pageClamped === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </div>

          <aside className="hidden lg:block w-full max-w-sm">
            <div className="sticky top-24 border p-6 shadow-sm bg-background rounded-md">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
              <div className="flex items-center justify-between mb-2">
                <p className="text-muted-foreground">Items ({cartItems.length})</p>
                <p>GHC{total}</p>
              </div>
              <div className="border-t my-4"></div>
              <div className="flex items-center justify-between mb-4">
                <p className="font-semibold text-lg">Total</p>
                <p className="text-xl font-bold">GHC{total}</p>
              </div>
              <Button size="lg" className="w-full py-6 text-base" onClick={handleCheckout}>
                Checkout
              </Button>
            </div>
          </aside>
        </div>
      )}

      {cartItems.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 w-full bg-background border-t shadow-lg p-4 flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">Total</p>
            <p className="text-xl font-bold">GHC{total}</p>
          </div>
          <Button size="lg" className="px-8 py-6 text-base" onClick={handleCheckout}>
            Checkout
          </Button>
        </div>
      )}
    </main>
  );
}
