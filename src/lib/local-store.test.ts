import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  createLocalMessage,
  deleteLocalMessage,
  getLocalAdminMessages,
  getLocalApprovedMessages,
  getLocalReports,
  getLocalStats,
  likeLocalMessage,
  reportLocalMessage,
  updateLocalMessageStatus,
} from "./local-store";

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "driftfish-"));
  process.env.DRIFTFISH_LOCAL_DATA_DIR = dir;
});

afterEach(async () => {
  delete process.env.DRIFTFISH_LOCAL_DATA_DIR;
  await rm(dir, { recursive: true, force: true });
});

describe("local store", () => {
  it("creates pending messages and exposes them to admin review", async () => {
    const created = await createLocalMessage({
      content: "今天真的很累。",
      ipHash: "ip-hash",
      fingerprint: "fingerprint",
    });

    expect(created.status).toBe("pending");
    await expect(getLocalApprovedMessages()).resolves.toEqual([]);
    await expect(getLocalAdminMessages("pending")).resolves.toMatchObject([{ content: "今天真的很累。" }]);
  });

  it("publishes, likes once per fingerprint, reports, and calculates stats", async () => {
    const created = await createLocalMessage({
      content: "谢谢你愿意听我说。",
      ipHash: "ip-hash",
      fingerprint: "author",
    });

    await updateLocalMessageStatus(created.id, "approved");
    await likeLocalMessage(created.id, "reader");
    await likeLocalMessage(created.id, "reader");
    await reportLocalMessage(created.id, "其他");

    await expect(getLocalApprovedMessages()).resolves.toMatchObject([{ content: "谢谢你愿意听我说。", likes: 1 }]);
    await expect(getLocalReports()).resolves.toMatchObject([{ message_id: created.id, reason: "其他" }]);
    await expect(getLocalStats()).resolves.toMatchObject({
      total: 1,
      today: 1,
      approved: 1,
      likes: 1,
      reports: 1,
    });
  });

  it("deletes messages and cascades reports and likes", async () => {
    const created = await createLocalMessage({
      content: "要删掉的小鱼。",
      ipHash: "ip-hash",
      fingerprint: "author",
    });
    await likeLocalMessage(created.id, "reader");
    await reportLocalMessage(created.id, "广告");
    await deleteLocalMessage(created.id);

    await expect(getLocalAdminMessages("pending")).resolves.toEqual([]);
    await expect(getLocalReports()).resolves.toEqual([]);
    await expect(getLocalStats()).resolves.toMatchObject({ total: 0, likes: 0, reports: 0 });
  });
});
