"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import EditStockForm from "@/components/dashboard/EditStockForm";
import DeleteStockAlert from "@/components/dashboard/DeleteStockAlert";

interface Stock {
  id: string;
  product_name: string;
  size: string;
  color_name: string;
  hex_code: string | null;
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

export default function StockManager() {
  const [stock, setStock] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    product_id: "",
    size: "M",
    color_id: "",
    quantity: 0,
  });

  useEffect(() => {
    fetchStock();
    fetchProducts();
    fetchColors();
  }, []);

  const fetchStock = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/stock");
      if (response.ok) {
        const data: Stock[] = await response.json();
        setStock(data);
      }
    } catch (error) {
      console.error("Error fetching stock:", error);
    } finally {
      setLoading(false);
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
      const response = await fetch("/api/admin/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        fetchStock();
        setOpen(false);
        setFormData({ product_id: "", size: "M", color_id: "", quantity: 0 });
      }
    } catch (error) {
      console.error("Error updating stock:", error);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading stock...</div>;
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Add Stock</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Stock</DialogTitle>
              <DialogDescription>
                Add or update stock for a product variant.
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
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product Name</TableHead>
            <TableHead>Size</TableHead>
            <TableHead>Color</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {stock.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center">
                No stock found
              </TableCell>
            </TableRow>
          ) : (
            stock.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.product_name}</TableCell>
                <TableCell>{item.size}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {item.hex_code && (
                      <div
                        className="w-4 h-4 rounded border border-gray-600"
                        style={{ backgroundColor: item.hex_code }}
                      />
                    )}
                    {item.color_name}
                  </div>
                </TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <EditStockForm
                      stockId={item.id}
                      onStockUpdated={fetchStock}
                    />
                    <DeleteStockAlert
                      stockId={item.id}
                      onStockDeleted={fetchStock}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
