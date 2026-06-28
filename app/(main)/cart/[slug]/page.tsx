"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/ProductCard";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { createClient } from "@/lib/supabase/client";
import { Trash2 } from "lucide-react";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  category_names?: string[];
}

interface StockItem {
  size: string;
  color_id: string;
  color_name: string;
  hex_code?: string;
  quantity: number;
}

interface CartItemDetails {
  id: string;
  product_id: string;
  product_name: string;
  price: number;
  images: string[];
  color_id: string;
  color_name: string;
  size: string;
  quantity: number;
}

export default function CartItemPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();
  const cartItemId = params.slug as string;

  const [item, setItem] = useState<CartItemDetails | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [colors, setColors] = useState<Array<{ id: string; name: string; hex_code?: string }>>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  const fetchData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/login");
        return;
      }

      // 1. Fetch the specific cart item
      const cartResponse = await fetch(`/api/cart`);
      if (!cartResponse.ok) throw new Error("Failed to fetch cart");
      const cartItems: CartItemDetails[] = await cartResponse.json();
      const currentItem = cartItems.find((i) => i.id === cartItemId);

      if (!currentItem) {
        router.push("/cart");
        return;
      }
      setItem(currentItem);
      setQuantity(currentItem.quantity);
      setSelectedSize(currentItem.size);
      setSelectedColor(currentItem.color_id);

      const productId = currentItem.product_id;

      // 2. Fetch the product details
      const productResponse = await fetch(`/api/products`);
      if (!productResponse.ok) throw new Error("Failed to fetch product");
      const products: Product[] = await productResponse.json();
      const foundProduct = products.find((p) => p.id === productId);

      if (foundProduct) {
        setProduct(foundProduct);
        fetchRelatedProducts(foundProduct);
      } else {
        router.push("/");
        return;
      }

      // 3. Fetch all stock for the product
      const stockResponse = await fetch(`/api/products/${productId}/stock`);
      if (stockResponse.ok) {
        const stockData: StockItem[] = await stockResponse.json();
        setStock(stockData);

        const uniqueColors = new Map<string, { id: string; name: string; hex_code?: string }>();
        const uniqueSizes = new Set<string>();

        stockData.forEach((s) => {
          if (s.quantity > 0) {
            uniqueSizes.add(s.size);
            if (!uniqueColors.has(s.color_id)) {
              uniqueColors.set(s.color_id, { id: s.color_id, name: s.color_name, hex_code: s.hex_code });
            }
          }
        });

        setColors(Array.from(uniqueColors.values()));
        setSizes(Array.from(uniqueSizes).sort());
      }

    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, [cartItemId, router, supabase]);

  useEffect(() => {
    if (cartItemId) {
      fetchData();
    }
  }, [cartItemId, fetchData]);

  const fetchRelatedProducts = async (currentProduct: Product) => {
    try {
      const response = await fetch("/api/products");
      if (response.ok) {
        const products: Product[] = await response.json();
        const related = products
          .filter(
            (p) =>
              p.id !== currentProduct.id &&
              p.category_names?.some((cat) =>
                currentProduct.category_names?.includes(cat)
              )
          )
          .slice(0, 4);
        setRelatedProducts(related);
      }
    } catch (error) {
      console.error("Error fetching related products:", error);
    }
  };

  const handleUpdateCart = async () => {
    if (!item) return;
    try {
      const response = await fetch(`/api/cart/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity, size: selectedSize, color_id: selectedColor }),
      });
      if (response.ok) {
        router.push("/cart");
      }
    } catch (error) {
      console.error("Error updating cart item:", error);
    }
  };

  const handleRemove = async () => {
    if (!item) return;
    try {
      const response = await fetch(`/api/cart/${item.id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        router.push("/cart");
      }
    } catch (error) {
      console.error("Error removing from cart:", error);
    }
  };

  if (loading || !product || !item) {
    return (
      <main className="container mx-auto p-4">
        <div className="text-center py-12">Loading item...</div>
      </main>
    );
  }

  const availableImages =
    product.images && product.images.length > 0
      ? product.images.map(
          (img) =>
            `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${img}`
        )
      : ["/placeholder.png"];

  const totalPrice = (parseFloat(product.price.toString()) * quantity).toFixed(2);
  const selectedStock = stock.find(
    (s) => s.size === selectedSize && s.color_id === selectedColor
  );
  const isOutOfStock = !selectedStock || selectedStock.quantity === 0;

  return (
    <main className="pb-24 container mx-auto p-4">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 lg:flex-0">
          <div className="lg:h-[calc(100vh-120px)] max-h-[600px] aspect-square bg-muted rounded-md overflow-hidden">
            <Carousel className="grid h-full">
              <CarouselContent className="h-full">
                {availableImages.map((img, idx) => (
                  <CarouselItem key={idx} className="relative">
                    <Image
                      src={img}
                      alt={product.name}
                      fill
                      sizes="296px"
                      className="w-full h-full object-cover"
                    />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-2" />
              <CarouselNext className="right-2" />
            </Carousel>
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-4">
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="text-muted-foreground">{product.description || "No description"}</p>

          <p className="text-xl">
            Price:{" "}
            <span className="text-2xl font-semibold text-primary">GHC{totalPrice}</span>
          </p>

          {isOutOfStock && (
            <p className="text-red-500 font-semibold">Out of Stock</p>
          )}

          <div>
            <p className="font-semibold mt-2">Quantity</p>
            <Input
              type="number"
              min={1}
              max={selectedStock?.quantity || 100}
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.max(1, Math.min(selectedStock?.quantity || 100, Number(e.target.value))))
              }
              className="w-20 border p-2"
              disabled={isOutOfStock}
            />
            {selectedStock && (
              <p className="text-sm text-muted-foreground mt-1">
                {selectedStock.quantity} available
              </p>
            )}
          </div>

          <div>
            <p className="font-semibold">Color</p>
            <div className="flex gap-2 flex-wrap">
              {colors.map((color) => (
                <Button
                  key={color.id}
                  variant={color.id === selectedColor ? "default" : "outline"}
                  onClick={() => setSelectedColor(color.id)}
                >
                  {color.hex_code && (
                    <span
                      className="w-4 h-4 rounded-full mr-2 border border-gray-300"
                      style={{ backgroundColor: color.hex_code }}
                    />
                  )}
                  {color.name}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-semibold">Size</p>
            <div className="flex gap-2 flex-wrap">
              {sizes.map((size) => (
                <Button
                  key={size}
                  variant={size === selectedSize ? "default" : "outline"}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              variant="default"
              onClick={handleUpdateCart}
              className="py-3 px-6 border-2 border-primary"
            >
              Update Cart
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemove}
              className="py-3 px-6 border-2"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Remove from Cart
            </Button>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-semibold mb-4">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                title={p.name}
                price={parseFloat(p.price.toString())}
                image={
                  p.images && p.images.length > 0
                    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${p.images[0]}`
                    : "/placeholder.png"
                }
              />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
