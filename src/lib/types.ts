export type MessageStatus = "pending" | "approved" | "rejected";
export type ReportReason = "垃圾信息" | "辱骂" | "广告" | "其他";

export type FishMessage = {
  id: string;
  content: string;
  status: MessageStatus;
  likes: number;
  created_at: string;
  ip_hash: string;
  fingerprint: string;
};

export type FishReport = {
  id: string;
  message_id: string;
  reason: ReportReason;
  created_at: string;
  messages?: Pick<FishMessage, "id" | "content" | "likes" | "created_at"> | null;
};

export type Stats = {
  total: number;
  today: number;
  approved: number;
  likes: number;
  reports: number;
};
