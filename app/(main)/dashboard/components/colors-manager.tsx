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
import EditColorForm from "@/components/dashboard/EditColorForm";
import DeleteColorAlert from "@/components/dashboard/DeleteColorAlert";

interface Color {
  id: string;
  name: string;
  hex_code: string | null;
  created_at: string;
}

export default function ColorsManager() {
  const [colors, setColors] = useState<Color[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", hex_code: "" });

  useEffect(() => {
    fetchColors();
  }, []);

  const fetchColors = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/colors");
      if (response.ok) {
        const data: Color[] = await response.json();
        setColors(data);
      }
    } catch (error) {
      console.error("Error fetching colors:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const response = await fetch("/api/admin/colors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        fetchColors();
        setOpen(false);
        setFormData({ name: "", hex_code: "" });
      }
    } catch (error) {
      console.error("Error creating color:", error);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading colors...</div>;
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Add Color</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Color</DialogTitle>
              <DialogDescription>Create a new color option.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="hex" className="text-right">
                  Hex Code
                </Label>
                <div className="col-span-3 flex gap-2">
                  <Input
                    id="hex"
                    value={formData.hex_code}
                    onChange={(e) =>
                      setFormData({ ...formData, hex_code: e.target.value })
                    }
                    placeholder="#000000"
                  />
                  {formData.hex_code && (
                    <div
                      className="w-10 h-10 rounded border border-gray-600"
                      style={{ backgroundColor: formData.hex_code }}
                    />
                  )}
                </div>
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
            <TableHead>Name</TableHead>
            <TableHead>Hex Code</TableHead>
            <TableHead>Preview</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {colors.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center">
                No colors found
              </TableCell>
            </TableRow>
          ) : (
            colors.map((color) => (
              <TableRow key={color.id}>
                <TableCell>{color.name}</TableCell>
                <TableCell>{color.hex_code || "N/A"}</TableCell>
                <TableCell>
                  {color.hex_code && (
                    <div
                      className="w-8 h-8 rounded border border-gray-600"
                      style={{ backgroundColor: color.hex_code }}
                    />
                  )}
                </TableCell>
                <TableCell>
                  {new Date(color.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <EditColorForm
                      colorId={color.id}
                      onColorUpdated={fetchColors}
                    />
                    <DeleteColorAlert
                      colorId={color.id}
                      onColorDeleted={fetchColors}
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
