"use client";

import { createClient } from "@/lib/supabase/client";
import { useState, useEffect, useCallback } from "react";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Heart, HeartMinus } from "lucide-react";

interface ProductCardProps {
  id: string;
  title: string;
  image: string;
  price: number;
}

interface CartItem {
  id: string;
  product_id: string;
}

export default function ProductCard({ id, title, price, image }: ProductCardProps) {
  const supabase = createClient();
  const [isInCart, setIsInCart] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  const checkCartStatus = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setIsInCart(false);
        setIsChecking(false);
        return;
      }

      const response = await fetch("/api/cart");
      if (response.ok) {
        const cartItems: CartItem[] = await response.json();
        const inCart = cartItems.some((item) => item.product_id === id);
        setIsInCart(inCart);
      }
    } catch (error) {
      console.error("Cart check failed:", error);
    } finally {
      setIsChecking(false);
    }
  }, [id, supabase]);

  useEffect(() => {
    checkCartStatus();
  }, [checkCartStatus]);

  const handleToggleIsInCart = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      window.location.href = "/auth/login";
      return;
    }

    try {
      if (isInCart) {
        // Find and remove from cart
        const response = await fetch("/api/cart");
        if (response.ok) {
          const cartItems: CartItem[] = await response.json();
          const item = cartItems.find((item) => item.product_id === id);
          if (item) {
            await fetch(`/api/cart/${item.id}`, { method: "DELETE" });
            setIsInCart(false);
          }
        }
      } else {
        // Add to cart with default size and color
        // You might want to show a modal to select size/color first
        const productResponse = await fetch(`/api/products/${id}/stock`);
        if (productResponse.ok) {
          const stock = await productResponse.json();
          if (stock.length > 0) {
            const firstStock = stock[0];
            await fetch("/api/cart", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                product_id: id,
                size: firstStock.size,
                color_id: firstStock.color_id,
                quantity: 1,
              }),
            });
            setIsInCart(true);
          }
        }
      }
    } catch (error) {
      console.error("Cart toggle failed:", error);
    }
  };

  if (isChecking) {
    return (
      <div className="relative flex flex-col gap-2 animate-pulse">
        <div className="relative aspect-[4/5] w-full rounded-md overflow-hidden bg-muted"></div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col gap-2">
      <div className="relative aspect-[4/5] w-full rounded-md overflow-hidden bg-muted">
        <Link href={`/products/${id}`}>
          <Image
            src={image}
            alt={title}
            fill
            sizes="296px"
            className="object-cover"
          />
        </Link>
        <Button
          size="icon"
          onClick={handleToggleIsInCart}
          variant="secondary"
          className={`absolute top-2 right-2 p-6 transition-colors ${
            isInCart
              ? "bg-red-100 text-black hover:bg-red-500 hover:text-white"
              : "bg-background hover:bg-primary hover:text-primary-foreground"
          }`}
        >
          {isInCart ? <HeartMinus className="w-4 h-4" /> : <Heart className="w-4 h-4" />}
        </Button>
      </div>

      <Link href={`/products/${id}`}>
        <div className="flex flex-col">
          <h3 className="text-sm truncate">{title}</h3>
          <p className="text-lg font-bold">GHC{price.toFixed(2)}</p>
        </div>
      </Link>
    </div>
  );
}
