import { createClient } from "@supabase/supabase-js";

export async function createSupabaseServerClient() {
  const { getSupabaseServiceRoleKey, getSupabaseUrl, hasSupabaseConfig } = await import("@/lib/env");

  if (!hasSupabaseConfig()) {
    throw new Error("Missing Supabase configuration.");
  }

  return createClient(
    getSupabaseUrl(),
    getSupabaseServiceRoleKey(),
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
