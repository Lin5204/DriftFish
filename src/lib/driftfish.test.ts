import { describe, expect, it } from "vitest";

import {
  buildShareCardData,
  canSubmitMessage,
  createFingerprint,
  isAdminPasswordValid,
  validateMessageContent,
} from "./driftfish";

describe("validateMessageContent", () => {
  it("trims valid content and accepts messages up to 200 characters", () => {
    expect(validateMessageContent("  今天真的很累。  ")).toEqual({
      ok: true,
      content: "今天真的很累。",
    });
    expect(validateMessageContent("鱼".repeat(200))).toEqual({
      ok: true,
      content: "鱼".repeat(200),
    });
  });

  it("rejects empty and overlong content with friendly messages", () => {
    expect(validateMessageContent("   ")).toEqual({
      ok: false,
      message: "先写下一点想说的话吧。",
    });
    expect(validateMessageContent("鱼".repeat(201))).toEqual({
      ok: false,
      message: "小鱼最多只能带走 200 个字。",
    });
  });
});

describe("canSubmitMessage", () => {
  const now = new Date("2026-06-23T12:00:00Z").getTime();

  it("allows submission when recent counts are under every rate limit", () => {
    const history = [
      now - 61_000,
      now - 9 * 60_000,
      now - 2 * 60 * 60_000,
    ];

    expect(canSubmitMessage(history, now)).toEqual({ ok: true });
  });

  it("allows up to three messages in one minute", () => {
    expect(canSubmitMessage([now - 20_000, now - 40_000], now)).toEqual({ ok: true });
  });

  it("blocks the one-minute, ten-minute, and daily windows", () => {
    expect(canSubmitMessage([now - 10_000, now - 30_000, now - 50_000], now)).toEqual({
      ok: false,
      message: "1 分钟内已经投放 3 条小鱼了，稍后再来吧。",
    });
    expect(canSubmitMessage([now - 2 * 60_000, now - 4 * 60_000, now - 9 * 60_000], now)).toEqual({
      ok: false,
      message: "这 10 分钟已经投放 3 条小鱼了，稍后再来吧。",
    });
    expect(canSubmitMessage(Array.from({ length: 20 }, (_, i) => now - (i + 1) * 61 * 60_000), now)).toEqual({
      ok: false,
      message: "今天已经投放 20 条小鱼了，明天再来吧。",
    });
  });
});

describe("createFingerprint", () => {
  it("creates a stable anonymous fingerprint from request traits", () => {
    const first = createFingerprint("127.0.0.1", "Mozilla/5.0", "zh-CN");
    const second = createFingerprint("127.0.0.1", "Mozilla/5.0", "zh-CN");

    expect(first).toBe(second);
    expect(first).toHaveLength(64);
    expect(first).not.toContain("127.0.0.1");
  });
});

describe("isAdminPasswordValid", () => {
  it("requires both configured and submitted passwords to match", () => {
    expect(isAdminPasswordValid("secret", "secret")).toBe(true);
    expect(isAdminPasswordValid("secret", "wrong")).toBe(false);
    expect(isAdminPasswordValid("", "secret")).toBe(false);
  });
});

describe("buildShareCardData", () => {
  it("normalizes share card copy and keeps the DriftFish attribution", () => {
    expect(
      buildShareCardData({
        content: "  有时候最难说出口的，\n反而是谢谢。  ",
        likes: 128,
      }),
    ).toEqual({
      content: "有时候最难说出口的，\n反而是谢谢。",
      likes: 128,
      brand: "漂流鱼",
      domain: "driftfish.com",
    });
  });
});
