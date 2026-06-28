"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function SidebarFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([10, 150]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
  const [categories, setCategories] = useState<string[]>([]);
  const [colors, setColors] = useState<Array<{ name: string; hex_code?: string }>>([]);

  const [openSections, setOpenSections] = useState({
    sizes: true,
    price: true,
    colors: true,
    categories: true,
  });

  useEffect(() => {
    fetchCategories();
    fetchColors();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/admin/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data.map((cat: { name: string }) => cat.name));
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchColors = async () => {
    try {
      const response = await fetch("/api/admin/colors");
      if (response.ok) {
        const data = await response.json();
        setColors(data.map((color: { name: string; hex_code?: string }) => ({ name: color.name, hex_code: color.hex_code })));
      }
    } catch (error) {
      console.error("Error fetching colors:", error);
    }
  };

  const toggleSelection = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    const cat = searchParams.get("category")?.split(",") ?? [];
    const siz = searchParams.get("size")?.split(",") ?? [];
    const col = searchParams.get("color")?.split(",") ?? [];
    const pmin = Number(searchParams.get("price_min") ?? 10);
    const pmax = Number(searchParams.get("price_max") ?? 150);

    setSelectedSizes(siz.filter(Boolean));
    setSelectedColors(col.filter(Boolean));
    setSelectedCategories(cat.filter(Boolean));
    if (!isNaN(pmin) && !isNaN(pmax)) setPriceRange([pmin, pmax]);
  }, [searchParams]);

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());

    if (selectedCategories.length)
      params.set("category", selectedCategories.join(","));
    else params.delete("category");

    if (selectedSizes.length)
      params.set("size", selectedSizes.join(","));
    else params.delete("size");

    if (selectedColors.length)
      params.set("color", selectedColors.join(","));
    else params.delete("color");

    if (Array.isArray(priceRange) && priceRange.length === 2) {
      params.set("price_min", String(priceRange[0]));
      params.set("price_max", String(priceRange[1]));
    } else {
      params.delete("price_min");
      params.delete("price_max");
    }

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const clearAllFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    ["category", "size", "color", "price_min", "price_max"].forEach((key) =>
      params.delete(key)
    );

    setSelectedCategories([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceRange([10, 150]);

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <aside className="hidden md:block w-64 h-fit sticky top-20">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-2xl font-semibold">Filters</CardTitle>
          <button
            onClick={clearAllFilters}
            className="text-sm text-muted-foreground hover:text-foreground underline"
          >
            Clear All
          </button>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {/* Categories */}
          <div>
            <button
              onClick={() => toggleSection("categories")}
              className="flex justify-between items-center w-full text-md font-medium"
            >
              Categories
              {openSections.categories ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {openSections.categories && (
              <div className="mt-2 flex flex-col gap-2">
                {categories.map((category) => (
                  <label key={category} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={selectedCategories.includes(category)}
                      onCheckedChange={() =>
                        toggleSelection(selectedCategories, setSelectedCategories, category)
                      }
                    />
                    <span className="text-sm">{category}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Sizes */}
          <div>
            <button
              onClick={() => toggleSection("sizes")}
              className="flex justify-between items-center w-full text-md font-medium"
            >
              Sizes
              {openSections.sizes ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {openSections.sizes && (
              <div className="mt-2 flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <Button
                    key={size}
                    variant={selectedSizes.includes(size) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleSelection(selectedSizes, setSelectedSizes, size)}
                  >
                    {size}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {/* Colors */}
          <div>
            <button
              onClick={() => toggleSection("colors")}
              className="flex justify-between items-center w-full text-md font-medium"
            >
              Colors
              {openSections.colors ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {openSections.colors && (
              <div className="mt-2 flex flex-wrap gap-2">
                {colors.map((color) => (
                  <Button
                    key={color.name}
                    variant={selectedColors.includes(color.name) ? "default" : "outline"}
                    size="sm"
                    className="flex items-center gap-2"
                    onClick={() => toggleSelection(selectedColors, setSelectedColors, color.name)}
                  >
                    {color.hex_code && (
                      <span
                        className="w-4 h-4 border rounded-full"
                        style={{ backgroundColor: color.hex_code }}
                      />
                    )}
                    {color.name}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {/* Price Range */}
          <div>
            <button
              onClick={() => toggleSection("price")}
              className="flex justify-between items-center w-full text-md font-medium"
            >
              Price Range
              {openSections.price ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {openSections.price && (
              <div className="mt-3 px-2">
                <Slider
                  value={priceRange}
                  min={0}
                  max={1000}
                  step={5}
                  onValueChange={(v) => setPriceRange(v as [number, number])}
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span>GHC{priceRange[0]}</span>
                  <span>GHC{priceRange[1]}</span>
                </div>
              </div>
            )}
          </div>

          <Button size="sm" className="w-full mt-2" onClick={applyFilters}>
            Apply Filters
          </Button>
        </CardContent>
      </Card>
    </aside>
  );
}
