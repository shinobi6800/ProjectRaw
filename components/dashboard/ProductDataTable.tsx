"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import AddProductForm from "./AddProductForm";
import EditProductForm from "./EditProductForm";
import DeleteProductAlert from "./DeleteProductAlert";

interface Product {
  id: string;
  name: string;
  price: number;
  is_active: boolean;
  created_at: string;
  description: string;
  images: string[];
}

export default function ProductDataTable() {
  const supabase = createClient();
  const [products, setProducts] = useState<Product[]>([]);

  const fetchProducts = useCallback(async () => {
    const { data, error } = await supabase.from("Products").select("*");
    if (error) {
      console.error("Error fetching products:", error);
    } else {
      setProducts(data);
    }
  }, [supabase]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <div>
      <div className="flex justify-end mb-4">
        <AddProductForm onProductAdded={fetchProducts} />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell>{product.name}</TableCell>
              <TableCell>${product.price}</TableCell>
              <TableCell>{product.is_active ? "Active" : "Inactive"}</TableCell>
              <TableCell>{new Date(product.created_at).toLocaleDateString()}</TableCell>
              <TableCell>
                <EditProductForm product={product} onProductUpdated={fetchProducts} />
                <DeleteProductAlert productId={product.id} onProductDeleted={fetchProducts} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
