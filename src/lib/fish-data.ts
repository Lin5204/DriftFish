import { headers } from "next/headers";

import { canSubmitMessage, createFingerprint, validateMessageContent } from "./driftfish";
import {
  createLocalMessage,
  deleteLocalMessage,
  getLocalAdminMessages,
  getLocalApprovedMessages,
  getLocalMessageHistory,
  getLocalReports,
  getLocalStats,
  likeLocalMessage,
  reportLocalMessage,
  updateLocalMessageStatus,
} from "./local-store";
import { assertProductionConfig, shouldUseLocalStore } from "./env";
import { createSupabaseServerClient } from "./supabase/server";
import type { FishMessage, FishReport, MessageStatus, ReportReason, Stats } from "./types";

export async function getApprovedMessages(limit = 12) {
  assertProductionConfig();
  if (shouldUseLocalStore()) {
    return getLocalApprovedMessages(limit);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error(error);
    return [];
  }

  return (data ?? []) as FishMessage[];
}

export async function getRandomApprovedMessage() {
  const messages = await getApprovedMessages(24);
  if (!messages.length) {
    return null;
  }

  return messages[Math.floor(Math.random() * messages.length)];
}

export async function getAdminMessages(status: MessageStatus) {
  assertProductionConfig();
  if (shouldUseLocalStore()) {
    return getLocalAdminMessages(status);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("status", status)
    .order("created_at", { ascending: false })
    .limit(80);

  if (error) {
    console.error(error);
    return [];
  }

  return (data ?? []) as FishMessage[];
}

export async function getReports() {
  assertProductionConfig();
  if (shouldUseLocalStore()) {
    return getLocalReports();
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("reports")
    .select("*, messages(id, content, likes, created_at)")
    .order("created_at", { ascending: false })
    .limit(80);

  if (error) {
    console.error(error);
    return [];
  }

  return (data ?? []) as FishReport[];
}

export async function getStats(): Promise<Stats> {
  assertProductionConfig();
  if (shouldUseLocalStore()) {
    return getLocalStats();
  }

  const supabase = await createSupabaseServerClient();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [messages, today, approved, reports] = await Promise.all([
    supabase.from("messages").select("likes", { count: "exact" }),
    supabase.from("messages").select("id", { count: "exact", head: true }).gte("created_at", startOfToday.toISOString()),
    supabase.from("messages").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("reports").select("id", { count: "exact", head: true }),
  ]);

  const likes = messages.data?.reduce((sum, message) => sum + Number(message.likes ?? 0), 0) ?? 0;

  return {
    total: messages.count ?? 0,
    today: today.count ?? 0,
    approved: approved.count ?? 0,
    likes,
    reports: reports.count ?? 0,
  };
}

export async function createMessage(formData: FormData) {
  assertProductionConfig();
  const validation = validateMessageContent(String(formData.get("content") ?? ""));
  if (!validation.ok) {
    return validation;
  }

  const identity = await getRequestIdentity();

  if (shouldUseLocalStore()) {
    const history = await getLocalMessageHistory(identity.fingerprint);
    const rateLimit = canSubmitMessage(
      history.map((createdAt) => new Date(createdAt).getTime()),
      Date.now(),
    );

    if (!rateLimit.ok) {
      return rateLimit;
    }

    await createLocalMessage({
      content: validation.content,
      ipHash: identity.ipHash,
      fingerprint: identity.fingerprint,
    });

    return { ok: true, message: "你的小鱼已经游进河里了。谢谢你愿意告诉我。" };
  }

  const supabase = await createSupabaseServerClient();
  const since = new Date(Date.now() - 24 * 60 * 60_000).toISOString();

  const { data: history, error: historyError } = await supabase
    .from("messages")
    .select("created_at")
    .eq("fingerprint", identity.fingerprint)
    .gte("created_at", since);

  if (historyError) {
    console.error(historyError);
    return { ok: false, message: "河流暂时有点拥挤，请稍后再试。" };
  }

  const rateLimit = canSubmitMessage(
    (history ?? []).map((entry) => new Date(entry.created_at).getTime()),
    Date.now(),
  );
  if (!rateLimit.ok) {
    return rateLimit;
  }

  const { error } = await supabase.from("messages").insert({
    content: validation.content,
    status: "pending",
    likes: 0,
    ip_hash: identity.ipHash,
    fingerprint: identity.fingerprint,
  });

  if (error) {
    console.error(error);
    return { ok: false, message: "小鱼刚刚没游出去，请再试一次。" };
  }

  return { ok: true, message: "你的小鱼已经游进河里了。谢谢你愿意告诉我。" };
}

export async function updateMessageStatus(id: string, status: MessageStatus) {
  assertProductionConfig();
  if (shouldUseLocalStore()) {
    await updateLocalMessageStatus(id, status);
    return { ok: true };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("messages").update({ status }).eq("id", id);

  if (error) {
    console.error(error);
    return { ok: false, message: "操作失败，请稍后再试。" };
  }

  return { ok: true };
}

export async function deleteMessage(id: string) {
  assertProductionConfig();
  if (shouldUseLocalStore()) {
    await deleteLocalMessage(id);
    return { ok: true };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("messages").delete().eq("id", id);

  if (error) {
    console.error(error);
    return { ok: false, message: "删除失败，请稍后再试。" };
  }

  return { ok: true };
}

export async function likeMessage(id: string) {
  assertProductionConfig();
  const identity = await getRequestIdentity();

  if (shouldUseLocalStore()) {
    const liked = await likeLocalMessage(id, identity.fingerprint);
    return liked ? { ok: true } : { ok: false, message: "这条小鱼你已经喜欢过了。" };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("like_message_once", {
    message_id: id,
    fingerprint: identity.fingerprint,
  });

  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "这条小鱼你已经喜欢过了。" };
    }

    console.error(error);
    return { ok: false, message: "点赞失败，请稍后再试。" };
  }

  return { ok: true };
}

export async function reportMessage(id: string, reason: ReportReason) {
  assertProductionConfig();
  if (shouldUseLocalStore()) {
    await reportLocalMessage(id, reason);
    return { ok: true };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("reports").insert({ message_id: id, reason });

  if (error) {
    console.error(error);
    return { ok: false, message: "举报失败，请稍后再试。" };
  }

  return { ok: true };
}

async function getRequestIdentity() {
  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() || headerStore.get("x-real-ip") || "127.0.0.1";
  const userAgent = headerStore.get("user-agent") ?? "unknown";
  const language = headerStore.get("accept-language") ?? "unknown";
  const fingerprint = createFingerprint(ip, userAgent, language);
  const ipHash = createFingerprint(ip, "driftfish-ip", "");

  return { fingerprint, ipHash };
}
