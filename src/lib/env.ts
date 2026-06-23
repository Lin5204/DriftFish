export const ADMIN_COOKIE = "driftfish_admin";

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD ?? (process.env.NODE_ENV === "production" ? "" : "driftfish");
}

export function getAdminSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET ?? getAdminPassword();
}

export function getSupabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

export function getSupabaseServiceRoleKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
}

export function hasSupabaseConfig() {
  return Boolean(getSupabaseUrl() && getSupabaseServiceRoleKey());
}

export function shouldUseLocalStore() {
  return process.env.NODE_ENV !== "production" && !hasSupabaseConfig();
}

export function assertProductionConfig() {
  if (process.env.NODE_ENV !== "production") {
    return;
  }

  const missing = [];
  if (!getSupabaseUrl()) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL");
  }
  if (!getSupabaseServiceRoleKey()) {
    missing.push("SUPABASE_SERVICE_ROLE_KEY");
  }
  if (!getAdminPassword()) {
    missing.push("ADMIN_PASSWORD");
  }
  if (!process.env.ADMIN_SESSION_SECRET) {
    missing.push("ADMIN_SESSION_SECRET");
  }

  if (missing.length) {
    throw new Error(`Missing production environment variables: ${missing.join(", ")}`);
  }
}
