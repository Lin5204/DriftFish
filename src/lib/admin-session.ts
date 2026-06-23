import { createHmac, timingSafeEqual } from "node:crypto";

import { getAdminSessionSecret } from "./env";

export function createAdminSessionValue() {
  const issuedAt = Date.now().toString();
  const signature = signAdminSession(issuedAt);
  return `${issuedAt}.${signature}`;
}

export function isAdminSessionValueValid(value?: string) {
  if (!value) {
    return false;
  }

  const [issuedAt, signature] = value.split(".");
  if (!issuedAt || !signature) {
    return false;
  }

  const age = Date.now() - Number(issuedAt);
  if (!Number.isFinite(age) || age < 0 || age > 7 * 24 * 60 * 60_000) {
    return false;
  }

  const expected = signAdminSession(issuedAt);
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature);

  return expectedBuffer.length === actualBuffer.length && timingSafeEqual(expectedBuffer, actualBuffer);
}

export function assertAdminSessionValue(value?: string) {
  if (!isAdminSessionValueValid(value)) {
    throw new Error("Unauthorized admin action.");
  }
}

function signAdminSession(issuedAt: string) {
  const secret = getAdminSessionSecret();
  if (!secret) {
    return "";
  }

  return createHmac("sha256", secret).update(issuedAt).digest("hex");
}
