import { NextResponse } from "next/server";

import { reportMessage } from "@/lib/fish-data";
import type { ReportReason } from "@/lib/types";

const reasons = new Set(["垃圾信息", "辱骂", "广告", "其他"]);

export async function POST(request: Request) {
  const body = (await request.json()) as { id?: string; reason?: string };
  const id = body.id ?? "";
  const reason = reasons.has(body.reason ?? "") ? (body.reason as ReportReason) : "其他";

  if (!id) {
    return NextResponse.json({ ok: false, message: "缺少留言 ID" }, { status: 400 });
  }

  const result = await reportMessage(id, reason);
  return NextResponse.json(result);
}
