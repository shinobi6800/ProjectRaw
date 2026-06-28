"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface StockItem {
  quantity: number;
  size: string;
  color: string;
  Products: {
    name: string;
  }[];
}

export default function StockDataTable() {
  const supabase = createClient();
  const [stock, setStock] = useState<StockItem[]>([]);

  useEffect(() => {
    const fetchStock = async () => {
      const { data, error } = await supabase
        .from("Stock")
        .select(`
          quantity,
          size,
          color,
          Products (name)
        `);

      if (error) {
        console.error("Error fetching stock:", error);
      } else {
        setStock(data as StockItem[]);
      }
    };

    fetchStock();
  }, [supabase]);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product Name</TableHead>
          <TableHead>Size</TableHead>
          <TableHead>Color</TableHead>
          <TableHead>Quantity</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {stock.map((item, index) => (
          <TableRow key={index}>
            <TableCell>{item.Products[0].name}</TableCell>
            <TableCell>{item.size}</TableCell>
            <TableCell>{item.color}</TableCell>
            <TableCell>{item.quantity}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
