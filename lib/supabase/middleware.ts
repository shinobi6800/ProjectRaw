// lib/supabase/middleware.ts
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Update request cookies (so downstream reads the latest)
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value, options);
          });

          // Re-create the response and attach updated cookies
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // Always read the user (refreshes session cookies if needed)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // ✅ Protect /dashboard routes
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    // Not logged in → go to login
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/auth/login";
      return NextResponse.redirect(url);
    }

    // Logged in → check admin flag using anon client (requires RLS)
    const { data: profile, error } = await supabase
      .from("users")
      .select("is_admin")
      .eq("id", user.id)
      .single();

    // Not admin (or profile missing) → kick back home
    if (error || !profile?.is_admin) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  // ✅ If user is already logged in, prevent visiting auth pages
  if (["/auth/login", "/auth/signup"].includes(request.nextUrl.pathname)) {
    if (user) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return supabaseResponse;
}
