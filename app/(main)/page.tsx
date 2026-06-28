"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import ProductCard from "@/components/ProductCard";
import SidebarFilters from "@/components/SidebarFilters";

// shadcn
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[];
  category_names?: string[];
  created_at?: string; // from Supabase
}

/* =========================
   HELPERS
========================= */
function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* =========================
   HERO SECTION
========================= */
function HeroSection() {
  return (
    <section className="container mx-auto mt-6 px-4">
      <div className="relative overflow-hidden rounded-2xl border bg-background shadow-sm">
        <div className="absolute inset-0">
          <Image
            src="/promo-hero.jpg"
            alt="Promotion"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-background/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent" />
        </div>

        <div className="relative p-8 sm:p-14">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">New Drop</Badge>
            <Badge>Promo</Badge>
            <Badge variant="sucess">Fast Delivery</Badge>
          </div>

          <div className="mt-6 max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
              Premium Deals. No Stress.
            </h1>

            <p className="mt-4 text-muted-foreground text-sm sm:text-base">
              Get the best deals on premium products from Bandstore . Limited time offer
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg">
                <Link href="/?promo=1">Shop Promos</Link>
              </Button>

              <Button asChild size="lg" variant="outline">
                <Link href="/?new=1">Explore New</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================
   PRODUCTS SECTION
========================= */
function Products() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  // Changes whenever URL filters change (so we reshuffle)
  const shuffleKey = useMemo(() => searchParams.toString(), [searchParams]);

  // Reset page on filter change
  useEffect(() => {
    setPage(1);
  }, [shuffleKey]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/products");
        if (response.ok) {
          const data = await response.json();
          setProducts(data || []);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const search = searchParams.get("search");
    const category = searchParams.get("category");

    const priceMinRaw = searchParams.get("price_min");
    const priceMaxRaw = searchParams.get("price_max");
    const priceMin = priceMinRaw ? Number(priceMinRaw) : undefined;
    const priceMax = priceMaxRaw ? Number(priceMaxRaw) : undefined;

    // hero toggles
    const promo = searchParams.get("promo") === "1";
    const isNew = searchParams.get("new") === "1";

    // new cutoff = now - 3 days
    const now = Date.now();
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
    const newCutoff = now - threeDaysMs;

    return products.filter((product) => {
      if (
        search &&
        !product.name.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }

      if (category) {
        const categories = category.split(",");
        const productCategories = product.category_names || [];
        if (!categories.some((cat) => productCategories.includes(cat))) {
          return false;
        }
      }

      // PROMOS: price <= 200
      if (promo && product.price > 200) return false;

      // NEW: created within last 3 days
      if (isNew) {
        const createdAt = product.created_at;
        if (!createdAt) return false;

        const createdTime = new Date(createdAt).getTime();
        if (Number.isNaN(createdTime)) return false;

        if (createdTime < newCutoff) return false;
      }

      if (typeof priceMin === "number" && !Number.isNaN(priceMin)) {
        if (product.price < priceMin) return false;
      }

      if (typeof priceMax === "number" && !Number.isNaN(priceMax)) {
        if (product.price > priceMax) return false;
      }

      return true;
    });
  }, [products, searchParams]);

  // ✅ Shuffle AFTER filtering, so pagination feels random too
  const randomizedProducts = useMemo(() => {
    // The shuffleKey makes this re-run when filters change.
    // It will also shuffle on first load.
    return shuffleArray(filteredProducts);
  }, [filteredProducts, shuffleKey]);

  const total = randomizedProducts.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageClamped = Math.min(Math.max(1, page), totalPages);
  const start = (pageClamped - 1) * pageSize;
  const end = start + pageSize;
  const paged = randomizedProducts.slice(start, end);

  return (
    <section className="flex-1">
      {loading ? (
        <div className="text-center py-12">Loading products...</div>
      ) : randomizedProducts.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No products found
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {paged.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              title={product.name}
              price={parseFloat(product.price.toString())}
              image={
                product.images && product.images.length > 0
                  ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/${product.images[0]}`
                  : "/placeholder.png"
              }
            />
          ))}
        </div>
      )}

      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            className="px-3 py-2 border rounded disabled:opacity-50"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={pageClamped === 1}
          >
            Prev
          </button>

          <span className="text-sm">
            Page {pageClamped} of {totalPages}
          </span>

          <button
            className="px-3 py-2 border rounded disabled:opacity-50"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={pageClamped === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}

/* =========================
   PAGE
========================= */
export default function Home() {
  return (
    <>
      <HeroSection />

      <main className="container mx-auto flex gap-6 p-4 mt-6">
        <Suspense fallback={<div>Loading filters...</div>}>
          <SidebarFilters />
        </Suspense>

        <Suspense fallback={<div>Loading products...</div>}>
          <Products />
        </Suspense>
      </main>
    </>
  );
}