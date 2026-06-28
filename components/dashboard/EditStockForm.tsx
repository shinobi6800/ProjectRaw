"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Stock {
  id: string;
  product_id: string;
  size: string;
  color_id: string;
  quantity: number;
}

interface Product {
  id: string;
  name: string;
}

interface Color {
  id: string;
  name: string;
}

export default function EditStockForm({
  stockId,
  onStockUpdated,
}: {
  stockId: string;
  onStockUpdated: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [formData, setFormData] = useState({
    product_id: "",
    size: "M",
    color_id: "",
    quantity: 0,
  });

  useEffect(() => {
    if (open) {
      fetchStock();
      fetchProducts();
      fetchColors();
    }
  }, [open]);

  const fetchStock = async () => {
    try {
      const response = await fetch(`/api/admin/stock/${stockId}`);
      if (response.ok) {
        const data: Stock = await response.json();
        setFormData({
          product_id: data.product_id,
          size: data.size,
          color_id: data.color_id,
          quantity: data.quantity,
        });
      }
    } catch (error) {
      console.error("Error fetching stock:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/admin/products");
      if (response.ok) {
        const data: Product[] = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchColors = async () => {
    try {
      const response = await fetch("/api/admin/colors");
      if (response.ok) {
        const data: Color[] = await response.json();
        setColors(data);
      }
    } catch (error) {
      console.error("Error fetching colors:", error);
    }
  };

  const handleSubmit = async () => {
    try {
      const response = await fetch(`/api/admin/stock/${stockId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onStockUpdated();
        setOpen(false);
      }
    } catch (error) {
      console.error("Error updating stock:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Stock</DialogTitle>
          <DialogDescription>
            Update the stock details for this product variant.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="product" className="text-right">
              Product
            </Label>
            <select
              id="product"
              value={formData.product_id}
              onChange={(e) =>
                setFormData({ ...formData, product_id: e.target.value })
              }
              className="col-span-3 p-2 rounded bg-gray-900 border border-gray-700"
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="size" className="text-right">
              Size
            </Label>
            <select
              id="size"
              value={formData.size}
              onChange={(e) =>
                setFormData({ ...formData, size: e.target.value })
              }
              className="col-span-3 p-2 rounded bg-gray-900 border border-gray-700"
            >
              <option value="XS">XS</option>
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
              <option value="XL">XL</option>
              <option value="XXL">XXL</option>
            </select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="color" className="text-right">
              Color
            </Label>
            <select
              id="color"
              value={formData.color_id}
              onChange={(e) =>
                setFormData({ ...formData, color_id: e.target.value })
              }
              className="col-span-3 p-2 rounded bg-gray-900 border border-gray-700"
            >
              <option value="">Select color</option>
              {colors.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="quantity" className="text-right">
              Quantity
            </Label>
            <Input
              id="quantity"
              type="number"
              value={formData.quantity}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  quantity: parseInt(e.target.value) || 0,
                })
              }
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
