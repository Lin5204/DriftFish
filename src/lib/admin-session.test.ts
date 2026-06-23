import { afterEach, describe, expect, it } from "vitest";

import { assertAdminSessionValue, createAdminSessionValue, isAdminSessionValueValid } from "./admin-session";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("admin session", () => {
  it("accepts signed session cookies and rejects missing or tampered values", () => {
    process.env.ADMIN_SESSION_SECRET = "test-session-secret";
    const value = createAdminSessionValue();

    expect(isAdminSessionValueValid(value)).toBe(true);
    expect(() => assertAdminSessionValue(value)).not.toThrow();
    expect(() => assertAdminSessionValue()).toThrow(/Unauthorized admin action/);
    expect(() => assertAdminSessionValue(`${Date.now()}.bad-signature`)).toThrow(/Unauthorized admin action/);
  });
});
