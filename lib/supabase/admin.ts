import { createClient as createServerClient } from "./server";
import { createClient } from "@supabase/supabase-js";

/**
 * Check if the current user is an admin
 * Returns null if not authenticated, false if user, true if admin
 */
export async function isAdmin(): Promise<boolean | null> {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }

  const supabaseAdmin = createClient(url, serviceKey);

  const { data, error } = await supabaseAdmin
    .from("users")            // ✅ back to users
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (error || !data) return false;

  return data.is_admin === true;
}

export async function getCurrentUserId(): Promise<string | null> {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id ?? null;
}

export async function requireAdmin(): Promise<void> {
  const adminStatus = await isAdmin();
  if (adminStatus !== true) {
    throw new Error("Admin access required");
  }
}
