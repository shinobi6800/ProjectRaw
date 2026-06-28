"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CartItemProps {
  id: string;
  productId: string;
  title: string;
  image: string;
  price: number;
  color: string;
  size: string;
  quantity: number;
  onUpdate: () => void;
}

export default function CartItem(props: CartItemProps) {
  const { id, title, image, price, color, size, quantity, onUpdate } = props;
  const subtotal = (price * quantity).toFixed(2);

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity < 1) {
      handleRemove();
      return;
    }

    try {
      const response = await fetch(`/api/cart/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQuantity }),
      });

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Error updating cart:", error);
    }
  };

  const handleRemove = async () => {
    try {
      const response = await fetch(`/api/cart/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Error removing from cart:", error);
    }
  };

  return (
    <div className="flex justify-between p-3 border bg-card rounded-md">
      <div className="flex gap-4 flex-1">
        <Link href={`/cart/${id}`} className="relative w-24 aspect-[4/5] overflow-hidden bg-muted rounded-md">
          <Image src={image} alt={title} fill className="object-cover" />
        </Link>

        <div className="flex flex-col justify-between flex-1">
          <div className="flex flex-col gap-1">
            <Link href={`/cart/${id}`}>
              <h3 className="font-bold text-sm hover:underline">{title}</h3>
            </Link>
            <p className="text-sm text-muted-foreground">Color: {color}</p>
            <p className="text-sm text-muted-foreground">Size: {size}</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-muted border rounded-md overflow-hidden">
              <Button
                size="icon"
                className="h-8 w-8"
                onClick={() => handleQuantityChange(quantity - 1)}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                type="number"
                value={quantity}
                readOnly
                className="w-12 h-8 text-center text-sm border-none text-muted-foreground"
              />
              <Button
                size="icon"
                className="h-8 w-8"
                onClick={() => handleQuantityChange(quantity + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-red-600 hover:text-red-700"
              onClick={handleRemove}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between items-end">
        <p className="text-sm text-muted-foreground">Subtotal: GHC{subtotal}</p>
        <p className="font-bold text-lg">GHC{price.toFixed(2)}</p>
      </div>
    </div>
  );
}
