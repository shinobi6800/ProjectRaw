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

interface Color {
  id: string;
  name: string;
  hex_code: string | null;
}

export default function EditColorForm({
  colorId,
  onColorUpdated,
}: {
  colorId: string;
  onColorUpdated: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", hex_code: "" });

  useEffect(() => {
    if (open) {
      fetchColor();
    }
  }, [open]);

  const fetchColor = async () => {
    try {
      const response = await fetch(`/api/admin/colors/${colorId}`);
      if (response.ok) {
        const data: Color = await response.json();
        setFormData({
          name: data.name,
          hex_code: data.hex_code || "",
        });
      }
    } catch (error) {
      console.error("Error fetching color:", error);
    }
  };

  const handleSubmit = async () => {
    try {
      const response = await fetch(`/api/admin/colors/${colorId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onColorUpdated();
        setOpen(false);
      }
    } catch (error) {
      console.error("Error updating color:", error);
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
          <DialogTitle>Edit Color</DialogTitle>
          <DialogDescription>Update the color details.</DialogDescription>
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
  );
}
