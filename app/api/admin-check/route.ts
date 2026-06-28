import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ authed: false, reason: "no user from getUser()" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("users")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  return NextResponse.json({
    authed: true,
    id: user.id,
    email: user.email,
    adminRow: data ?? null,
    adminError: error?.message ?? null,
  });
}
