import { afterEach, describe, expect, it } from "vitest";

import {
  assertProductionConfig,
  getSupabaseServiceRoleKey,
  hasSupabaseConfig,
  shouldUseLocalStore,
} from "./env";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("environment configuration", () => {
  it("allows the local JSON store outside production when Supabase is not configured", () => {
    process.env.NODE_ENV = "development";
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    expect(hasSupabaseConfig()).toBe(false);
    expect(shouldUseLocalStore()).toBe(true);
    expect(() => assertProductionConfig()).not.toThrow();
  });

  it("requires Supabase and admin secrets in production", () => {
    process.env.NODE_ENV = "production";
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.ADMIN_PASSWORD;

    expect(shouldUseLocalStore()).toBe(false);
    expect(() => assertProductionConfig()).toThrow(/Missing production environment variables/);
  });

  it("uses the service role key for server-side Supabase access", () => {
    process.env.NODE_ENV = "production";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role";
    process.env.ADMIN_PASSWORD = "admin-password";
    process.env.ADMIN_SESSION_SECRET = "session-secret";

    expect(hasSupabaseConfig()).toBe(true);
    expect(shouldUseLocalStore()).toBe(false);
    expect(getSupabaseServiceRoleKey()).toBe("service-role");
    expect(() => assertProductionConfig()).not.toThrow();
  });
});
