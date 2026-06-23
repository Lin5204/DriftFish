"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { assertAdminSessionValue, createAdminSessionValue } from "@/lib/admin-session";
import { createMessage, deleteMessage, likeMessage, reportMessage, updateMessageStatus } from "@/lib/fish-data";
import { ADMIN_COOKIE, getAdminPassword } from "@/lib/env";
import { isAdminPasswordValid } from "@/lib/driftfish";
import type { MessageStatus, ReportReason } from "@/lib/types";

export async function submitFish(_: unknown, formData: FormData) {
  const result = await createMessage(formData);
  revalidatePath("/");
  return result;
}

export async function likeFish(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (id) {
    await likeMessage(id);
    revalidatePath("/wall");
  }
}

export async function reportFish(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const reason = String(formData.get("reason") ?? "其他") as ReportReason;
  if (id) {
    await reportMessage(id, reason);
    revalidatePath("/wall");
    revalidatePath("/admin");
  }
}

export async function submitReport(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const reason = String(formData.get("reason") ?? "其他") as ReportReason;
  if (id) {
    await reportMessage(id, reason);
    revalidatePath("/admin");
  }
}

export async function adminLogin(_: unknown, formData: FormData) {
  const password = String(formData.get("password") ?? "");

  if (!isAdminPasswordValid(getAdminPassword(), password)) {
    return { ok: false, message: "密码不对，小鱼还不能让你进后台。" };
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, createAdminSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });

  redirect("/admin");
}

export async function adminLogout() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
  redirect("/");
}

export async function setFishStatus(formData: FormData) {
  await requireAdminSession();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "pending") as MessageStatus;
  if (id) {
    await updateMessageStatus(id, status);
    revalidatePath("/admin");
    revalidatePath("/wall");
    revalidatePath("/");
  }
}

export async function batchSetFishStatus(formData: FormData) {
  await requireAdminSession();
  const ids = formData.getAll("ids").map(String).filter(Boolean);
  const status = String(formData.get("status") ?? "pending") as MessageStatus;

  await Promise.all(ids.map((id) => updateMessageStatus(id, status)));
  revalidatePath("/admin");
  revalidatePath("/wall");
  revalidatePath("/");
}

export async function removeFish(formData: FormData) {
  await requireAdminSession();
  const id = String(formData.get("id") ?? "");
  if (id) {
    await deleteMessage(id);
    revalidatePath("/admin");
    revalidatePath("/wall");
    revalidatePath("/");
  }
}

async function requireAdminSession() {
  const cookieStore = await cookies();
  assertAdminSessionValue(cookieStore.get(ADMIN_COOKIE)?.value);
}
