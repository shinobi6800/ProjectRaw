"use client";

import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import { useTheme } from "@/hooks/useTheme";
import { Sun, Moon, Search, LogOut, ShoppingCart, Package, Settings, HelpCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface User {
  name: string;
  email: string;
  is_admin: boolean;
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();
  const { theme, toggle } = useTheme();

  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [isSearchMenuOpen, setIsSearchMenuOpen] = useState(false);
  const [filters, setFilters] = useState({ category: "", search: "" });
  const [categories, setCategories] = useState<string[]>([]);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        setIsLoggedIn(true);
        const { data: userProfile } = await supabase
          .from("users")
          .select("email, is_admin")
          .eq("id", authUser.id)
          .maybeSingle();

        if (userProfile) {
          setUser({
            name: authUser.email?.split("@")[0] || "User",
            email: userProfile.email || authUser.email || "",
            is_admin: userProfile.is_admin || false,
          });
          setIsAdmin(userProfile.is_admin || false);
        } else {
          setUser({
            name: authUser.email?.split("@")[0] || "User",
            email: authUser.email ?? "",
            is_admin: false,
          });
        }

        const { count } = await supabase
          .from("cart")
          .select("*", { count: "exact", head: true })
          .eq("user_id", authUser.id);
        setCartCount(count || 0);
      } else {
        setIsLoggedIn(false);
        setUser(null);
        setIsAdmin(false);
        setCartCount(0);
      }
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        getUser();
      } else {
        setIsLoggedIn(false);
        setUser(null);
        setIsAdmin(false);
        setCartCount(0);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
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
    fetchCategories();
  }, []);

  useEffect(() => {
    if (isSearchMenuOpen) searchRef.current?.focus();
  }, [isSearchMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (filters.search.trim()) params.set("search", filters.search.trim());
    if (filters.category) params.set("category", filters.category);
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setUser(null);
    setIsAdmin(false);
    setCartCount(0);
    router.push("/");
    router.refresh();
  };

  return (
    <>
      <nav className="fixed z-50 flex flex-col gap-4 w-full p-3 sm:p-4 border-b bg-background border-border">
        <div className="flex items-center justify-between container mx-auto gap-2">

          {/* LOGO */}
          <Link href="/" className="flex items-center shrink-0">
            <div className="relative h-10 w-28 sm:h-14 sm:w-48">
              <Image
                src="/LOGO.png"
                alt="Band Store"
                fill
                className="object-contain"
                priority
              />
            </div>
          </Link>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-1 sm:gap-3 ml-auto">

            {/* Desktop search + dashboard */}
            {isLoggedIn && (
              <div className="hidden md:flex items-center gap-3">
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center overflow-hidden rounded-md border"
                >
                  <Input
                    placeholder="Search products..."
                    className="border-none focus-visible:ring-0 focus-visible:ring-offset-0 px-4 w-56"
                    value={filters.search}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, search: e.target.value }))
                    }
                  />
                  <Button size="icon" className="border-none">
                    <Search className="h-5 w-5" />
                  </Button>
                </form>

                {isAdmin && (
                  <Button variant="outline" onClick={() => router.push("/dashboard")}>
                    Dashboard
                  </Button>
                )}
              </div>
            )}

            {!isLoggedIn ? (
              <>
                <Button variant="ghost" size="icon" onClick={toggle}>
                  {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </Button>
                <Button variant="link" size="sm" asChild>
                  <Link href="/auth/login">Login</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/auth/signup">Sign Up</Link>
                </Button>
              </>
            ) : (
              <>
                {/* Mobile search toggle */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  onClick={() => setIsSearchMenuOpen((prev) => !prev)}
                >
                  <Search className="h-4 w-4" />
                </Button>

                {/* Theme toggle */}
                <Button variant="ghost" size="icon" onClick={toggle}>
                  {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </Button>

                {/* Cart */}
                <Button variant="ghost" size="icon" asChild className="relative">
                  <Link href="/cart">
                    <ShoppingCart className="h-4 w-4" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                </Button>

                {/* Avatar dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="hover:bg-accent shrink-0">
                      <Avatar className="h-7 w-7 sm:h-8 sm:w-8 border">
                        <AvatarImage src="" alt="User avatar" />
                        <AvatarFallback className="text-xs">
                          {user?.name
                            ?.split(" ")
                            .map((n: string) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2) || "U"}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel>
                      <div className="flex flex-col">
                        <span className="font-medium truncate">{user?.name}</span>
                        <span className="text-xs text-muted-foreground truncate">
                          {user?.email}
                        </span>
                        {isAdmin && (
                          <span className="text-xs text-primary mt-1">Admin</span>
                        )}
                      </div>
                    </DropdownMenuLabel>

                    <DropdownMenuSeparator />

                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard">Admin Dashboard</Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link href="/users">All users</Link>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuItem className="text-green-400 cursor-pointer" asChild>
                      <Link href="/orders" className="flex items-center">
                        <Package className="w-4 h-4 mr-2" />
                        Orders
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem className="text-blue-400 cursor-pointer" asChild>
                      <Link href="/settings" className="flex items-center">
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem className="cursor-pointer" asChild>
                      <Link href="/support" className="flex items-center">
                        <HelpCircle className="w-4 h-4 mr-2" />
                        Support
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="text-red-600 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 mr-2" /> Log Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </div>

        {/* Mobile search panel */}
        {isLoggedIn && (
          <div className={`${isSearchMenuOpen ? "block" : "hidden"} md:hidden container mx-auto`}>
            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2">
              <Input
                ref={searchRef}
                placeholder="Search products..."
                className="p-5 border-2"
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
              />

              <div className="w-full overflow-x-auto">
                <div className="flex gap-2 py-1">
                  {categories.map((category) => (
                    <Badge
                      key={category}
                      variant={filters.category === category ? "default" : "outline"}
                      className="px-4 py-2 cursor-pointer whitespace-nowrap"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          category: prev.category === category ? "" : category,
                        }))
                      }
                    >
                      {category}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button size="lg" type="submit">
                Apply
              </Button>
            </form>
          </div>
        )}
      </nav>

      <div className="h-[70px]" />
    </>
  );
}