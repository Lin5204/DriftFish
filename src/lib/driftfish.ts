import { createHash, timingSafeEqual } from "node:crypto";

type Result<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : T))
  | { ok: false; message: string };

export function validateMessageContent(input: string): Result<{ content: string }> {
  const content = input.trim();

  if (!content) {
    return { ok: false, message: "先写下一点想说的话吧。" };
  }

  if (content.length > 200) {
    return { ok: false, message: "小鱼最多只能带走 200 个字。" };
  }

  return { ok: true, content };
}

export function canSubmitMessage(history: number[], now = Date.now()): Result {
  const oneMinute = 60_000;
  const tenMinutes = 10 * oneMinute;
  const oneDay = 24 * 60 * oneMinute;

  const inLastMinute = history.filter((createdAt) => now - createdAt < oneMinute).length;
  if (inLastMinute >= 3) {
    return { ok: false, message: "1 分钟内已经投放 3 条小鱼了，稍后再来吧。" };
  }

  const inLastTenMinutes = history.filter((createdAt) => now - createdAt < tenMinutes).length;
  if (inLastTenMinutes >= 3) {
    return { ok: false, message: "这 10 分钟已经投放 3 条小鱼了，稍后再来吧。" };
  }

  const inLastDay = history.filter((createdAt) => now - createdAt < oneDay).length;
  if (inLastDay >= 20) {
    return { ok: false, message: "今天已经投放 20 条小鱼了，明天再来吧。" };
  }

  return { ok: true };
}

export function createFingerprint(ip: string, userAgent: string, acceptLanguage: string) {
  return createHash("sha256")
    .update([ip, userAgent, acceptLanguage].join("|"))
    .digest("hex");
}

export function isAdminPasswordValid(configuredPassword = "", submittedPassword = "") {
  if (!configuredPassword || !submittedPassword) {
    return false;
  }

  const configured = Buffer.from(configuredPassword);
  const submitted = Buffer.from(submittedPassword);

  return configured.length === submitted.length && timingSafeEqual(configured, submitted);
}

export function buildShareCardData(message: { content: string; likes: number }) {
  return {
    content: message.content.trim(),
    likes: message.likes,
    brand: "漂流鱼",
    domain: "driftfish.com",
  };
}
