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

interface CartItem {
  id: string;
  product_id: string;
  size: string;
  color_id: string;
  quantity: number;
}

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();
  const productId = params.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [colors, setColors] = useState<Array<{ id: string; name: string; hex_code?: string }>>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [cartStatus, setCartStatus] = useState<"notInCart" | "isAdding" | "inCart">("notInCart");
  const [cartItemId, setCartItemId] = useState<string | null>(null);

  const fetchRelatedProducts = useCallback(async (currentProduct: Product) => {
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
  }, []);

  const fetchProduct = useCallback(async () => {
    try {
      const response = await fetch(`/api/products`);
      if (response.ok) {
        const products: Product[] = await response.json();
        const foundProduct = products.find((p) => p.id === productId);
        if (foundProduct) {
          setProduct(foundProduct);
          fetchRelatedProducts(foundProduct);
        } else {
          router.push("/");
        }
      }
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  }, [productId, router, fetchRelatedProducts]);

  const fetchStock = useCallback(async () => {
    try {
      const response = await fetch(`/api/products/${productId}/stock`);
      if (response.ok) {
        const stockData: StockItem[] = await response.json();
        console.log("[ProductPage] fetched stock:", { count: stockData.length, stockData });
        setStock(stockData);

        // Extract unique colors and sizes
        const uniqueColors = new Map<string, { id: string; name: string; hex_code?: string }>();
        const uniqueSizes = new Set<string>();

        stockData.forEach((item) => {
          if (item.quantity > 0) {
            uniqueSizes.add(item.size);
            if (!uniqueColors.has(item.color_id)) {
              uniqueColors.set(item.color_id, {
                id: item.color_id,
                name: item.color_name,
                hex_code: item.hex_code,
              });
            }
          }
        });

        const colorsArr = Array.from(uniqueColors.values());
        const sizesArr = Array.from(uniqueSizes).sort();
        console.log("[ProductPage] unique colors & sizes:", { colorsArr, sizesArr });
        setColors(colorsArr);
        setSizes(sizesArr);

        // Set defaults using computed arrays (not stale state)
        if (sizesArr.length > 0 && !selectedSize) {
          const defaultSize = sizesArr[0];
          console.log("[ProductPage] defaulting size to", defaultSize);
          setSelectedSize(defaultSize);
        }
        if (colorsArr.length > 0 && !selectedColor) {
          const defaultColor = colorsArr[0].id;
          console.log("[ProductPage] defaulting color to", defaultColor);
          setSelectedColor(defaultColor);
        }
      }
    } catch (error) {
      console.error("Error fetching stock:", error);
    }
  }, [productId, selectedColor, selectedSize]);

  const checkCartStatus = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    try {
      const response = await fetch("/api/cart");
      if (response.ok) {
        const cartItems: CartItem[] = await response.json();
        console.log("[ProductPage] cart items for status check:", cartItems);
        const item = cartItems.find(
          (item: CartItem) =>
            item.product_id === productId &&
            item.size === selectedSize &&
            item.color_id === selectedColor
        );
        if (item) {
          setCartStatus("inCart");
          setCartItemId(item.id);
          setQuantity(item.quantity);
        } else {
          setCartStatus("notInCart");
          setCartItemId(null);
        }
      }
    } catch (error) {
      console.error("Error checking cart:", error);
    }
  }, [supabase, productId, selectedSize, selectedColor]);

  useEffect(() => {
    fetchProduct();
    fetchStock();
  }, [productId, fetchProduct, fetchStock]);

  useEffect(() => {
    if (selectedSize && selectedColor && product) {
      checkCartStatus();
    }
  }, [selectedSize, selectedColor, product, checkCartStatus]);


  const handleToggleCart = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/auth/login");
      return;
    }

    if (cartStatus === "isAdding") return;

    if (cartStatus === "inCart" && cartItemId) {
      // Remove from cart
      try {
        const response = await fetch(`/api/cart/${cartItemId}`, {
          method: "DELETE",
        });
        if (response.ok) {
          setCartStatus("notInCart");
          setCartItemId(null);
        }
      } catch (error) {
        console.error("Error removing from cart:", error);
      }
      return;
    }

    // Add to cart
    setCartStatus("isAdding");
    try {
      console.log("[ProductPage] adding to cart payload:", {
        product_id: productId,
        size: selectedSize,
        color_id: selectedColor,
        quantity,
      });
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId,
          size: selectedSize,
          color_id: selectedColor,
          quantity,
        }),
      });

      if (response.ok) {
        const item: CartItem = await response.json();
        console.log("[ProductPage] add to cart response:", item);
        setCartStatus("inCart");
        setCartItemId(item.id);
      } else {
        console.warn("[ProductPage] add to cart failed with status", response.status);
        setCartStatus("notInCart");
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      setCartStatus("notInCart");
    }
  };

  const handleCheckout = () => {
    router.push("/cart");
  };

  if (loading || !product) {
    return (
      <main className="container mx-auto p-4">
        <div className="text-center py-12">Loading product...</div>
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
  console.log("[ProductPage] selection & stock check:", {
    selectedSize,
    selectedColor,
    selectedStock,
    totalStock: stock?.length || 0,
  });

  return (
    <main className="pb-24 container mx-auto p-4 m-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 lg:flex-0">
          <div className="lg:h-[calc(100vh-120px)] max-h-[600px] aspect-square bg-muted rounded-md overflow-hidden">
            <Carousel className="grid h-full">
              <CarouselContent className="h-full">
                {availableImages.map((img, idx) => (
                  <CarouselItem key={idx} className="h-full">
                    <Image
                      src={img}
                      alt={product.name}
                      fill
                      className="w-full h-full object-cover"
                       style={{
                    objectFit: 'cover',
                  }}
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
                  disabled={isOutOfStock}
                >
                  {color.hex_code && (
                    <span
                      className="w-4 h-4 rounded-full mr-2 border border-gray-300 border-solid"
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
                  disabled={isOutOfStock}
                >
                  {size}
                </Button>
              ))}
            </div>
          </div>

          <div className="hidden lg:flex gap-3 mt-6">
            <Button
              variant="outline"
              onClick={handleToggleCart}
              disabled={cartStatus === "isAdding" || isOutOfStock}
              className={`py-3 px-6 border-2 ${
                cartStatus === "inCart"
                  ? "text-red-600 bg-red-50 border-red-600 hover:text-red-600 hover:bg-red-50"
                  : "border-primary"
              }`}
            >
              {cartStatus === "isAdding"
                ? "Updating..."
                : cartStatus === "inCart"
                ? "Remove from Cart"
                : "Add to Cart"}
            </Button>

            <Button variant="default" className="py-3 px-6" onClick={handleCheckout}>
              Checkout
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

      <div className="lg:hidden fixed bottom-0 left-0 w-full flex gap-2 p-2 bg-background border-t-2">
        <Button
          variant="outline"
          onClick={handleToggleCart}
          disabled={cartStatus === "isAdding" || isOutOfStock}
          className={`flex-grow py-6 border-2 ${
            cartStatus === "inCart"
              ? "text-red-600 bg-red-50 border-red-600 hover:text-red-600 hover:bg-red-50"
              : "border-primary"
          }`}
        >
          {cartStatus === "isAdding"
            ? "Updating..."
            : cartStatus === "inCart"
            ? "Remove from Cart"
            : "Add to Cart"}
        </Button>

        <Button variant="default" className="py-6 px-8" onClick={handleCheckout}>
          Checkout
        </Button>
      </div>
    </main>
  );
}
