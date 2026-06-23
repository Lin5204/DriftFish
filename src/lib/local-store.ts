import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";

import type { FishMessage, FishReport, MessageStatus, ReportReason, Stats } from "./types";

type LocalLike = {
  message_id: string;
  fingerprint: string;
  created_at: string;
};

type LocalData = {
  messages: FishMessage[];
  reports: FishReport[];
  likes: LocalLike[];
};

export async function getLocalApprovedMessages(limit = 12) {
  const data = await readData();
  return data.messages
    .filter((message) => message.status === "approved")
    .sort(byNewest)
    .slice(0, limit);
}

export async function getLocalAdminMessages(status: MessageStatus) {
  const data = await readData();
  return data.messages.filter((message) => message.status === status).sort(byNewest).slice(0, 80);
}

export async function getLocalReports() {
  const data = await readData();
  return data.reports
    .map((report) => ({
      ...report,
      messages: data.messages.find((message) => message.id === report.message_id) ?? null,
    }))
    .sort(byNewest)
    .slice(0, 80);
}

export async function getLocalStats(): Promise<Stats> {
  const data = await readData();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  return {
    total: data.messages.length,
    today: data.messages.filter((message) => new Date(message.created_at) >= startOfToday).length,
    approved: data.messages.filter((message) => message.status === "approved").length,
    likes: data.messages.reduce((sum, message) => sum + message.likes, 0),
    reports: data.reports.length,
  };
}

export async function getLocalMessageHistory(fingerprint: string) {
  const data = await readData();
  return data.messages.filter((message) => message.fingerprint === fingerprint).map((message) => message.created_at);
}

export async function createLocalMessage(input: { content: string; ipHash: string; fingerprint: string }) {
  const data = await readData();
  const message: FishMessage = {
    id: randomUUID(),
    content: input.content,
    status: "pending",
    likes: 0,
    created_at: new Date().toISOString(),
    ip_hash: input.ipHash,
    fingerprint: input.fingerprint,
  };

  data.messages.unshift(message);
  await writeData(data);
  return message;
}

export async function updateLocalMessageStatus(id: string, status: MessageStatus) {
  const data = await readData();
  data.messages = data.messages.map((message) => (message.id === id ? { ...message, status } : message));
  await writeData(data);
}

export async function deleteLocalMessage(id: string) {
  const data = await readData();
  data.messages = data.messages.filter((message) => message.id !== id);
  data.reports = data.reports.filter((report) => report.message_id !== id);
  data.likes = data.likes.filter((like) => like.message_id !== id);
  await writeData(data);
}

export async function likeLocalMessage(id: string, fingerprint: string) {
  const data = await readData();
  const exists = data.likes.some((like) => like.message_id === id && like.fingerprint === fingerprint);
  if (exists) {
    return false;
  }

  data.likes.push({ message_id: id, fingerprint, created_at: new Date().toISOString() });
  data.messages = data.messages.map((message) => (message.id === id ? { ...message, likes: message.likes + 1 } : message));
  await writeData(data);
  return true;
}

export async function reportLocalMessage(id: string, reason: ReportReason) {
  const data = await readData();
  const report: FishReport = {
    id: randomUUID(),
    message_id: id,
    reason,
    created_at: new Date().toISOString(),
  };

  data.reports.unshift(report);
  await writeData(data);
  return report;
}

async function readData(): Promise<LocalData> {
  try {
    return JSON.parse(await readFile(getDataFile(), "utf8")) as LocalData;
  } catch {
    return createEmptyData();
  }
}

async function writeData(data: LocalData) {
  await mkdir(getDataDir(), { recursive: true });
  await writeFile(getDataFile(), `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function getDataDir() {
  return process.env.DRIFTFISH_LOCAL_DATA_DIR || join(process.cwd(), ".driftfish-local");
}

function getDataFile() {
  return join(getDataDir(), "data.json");
}

function byNewest(a: { created_at: string }, b: { created_at: string }) {
  return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
}

function createEmptyData(): LocalData {
  return {
    messages: [],
    reports: [],
    likes: [],
  };
}
