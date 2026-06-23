"use client";

import { Download, Flag, Heart, X } from "lucide-react";
import { useState, useTransition } from "react";

import { likeFish } from "@/app/actions";
import { buildShareCardData } from "@/lib/driftfish";
import { getLikedFish, saveLikedFish } from "@/lib/liked-fish";

type WallActionsProps = {
  id: string;
  content: string;
  likes: number;
};

type ShareCardData = ReturnType<typeof buildShareCardData>;

const reportReasons = ["垃圾信息", "辱骂", "广告", "其他"] as const;

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  color: string,
) {
  drawRoundRect(ctx, x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawPixelFish(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  const unit = scale;
  const fill = (color: string, px: number, py: number, w = 1, h = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + px * unit, y + py * unit, w * unit, h * unit);
  };

  fill("#5d9fc9", 3, 1, 5, 1);
  fill("#5d9fc9", 2, 2, 7, 1);
  fill("#5d9fc9", 1, 3, 8, 2);
  fill("#5d9fc9", 2, 5, 7, 1);
  fill("#5d9fc9", 3, 6, 5, 1);
  fill("#f2c66d", 0, 2, 2, 1);
  fill("#f2c66d", 0, 5, 2, 1);
  fill("#f2c66d", 8, 2, 2, 1);
  fill("#f2c66d", 8, 5, 2, 1);
  fill("#2f2b27", 7, 3, 1, 1);
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  const paragraphs = text.split(/\r?\n/);

  for (const paragraph of paragraphs) {
    let line = "";

    for (const char of paragraph) {
      const nextLine = line + char;
      if (line && ctx.measureText(nextLine).width > maxWidth) {
        lines.push(line);
        line = char;
      } else {
        line = nextLine;
      }
    }

    if (line) {
      lines.push(line);
    } else if (!paragraph) {
      lines.push("");
    }
  }

  return lines;
}

function createShareCardImage(share: ShareCardData) {
  const canvas = document.createElement("canvas");
  const width = 900;
  const height = 1200;
  const ratio = window.devicePixelRatio || 1;

  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas is not available.");
  }

  ctx.scale(ratio, ratio);
  ctx.fillStyle = "#fffaf2";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#5a4434";
  ctx.lineWidth = 4;
  drawRoundRect(ctx, 54, 54, width - 108, height - 108, 18);
  ctx.stroke();

  ctx.strokeStyle = "rgba(87, 136, 157, 0.26)";
  ctx.lineWidth = 5;
  for (const y of [265, 286, 307]) {
    ctx.beginPath();
    for (let x = 86; x <= width - 86; x += 28) {
      const waveY = y + Math.sin(x / 42) * 8;
      if (x === 86) {
        ctx.moveTo(x, waveY);
      } else {
        ctx.lineTo(x, waveY);
      }
    }
    ctx.stroke();
  }

  drawPixelFish(ctx, 367, 132, 18);
  fillRoundRect(ctx, 316, 235, 268, 52, 8, "rgba(255, 250, 242, 0.86)");

  ctx.textAlign = "center";
  ctx.fillStyle = "#2f2b27";
  ctx.font = "700 44px 'Noto Sans SC', 'Microsoft YaHei', sans-serif";
  ctx.fillText(share.brand, width / 2, 386);

  ctx.fillStyle = "#82644f";
  ctx.font = "500 26px 'Noto Sans SC', 'Microsoft YaHei', sans-serif";
  ctx.fillText("一条被捞起的小鱼", width / 2, 434);

  ctx.textAlign = "left";
  ctx.fillStyle = "#302921";
  ctx.font = "700 42px 'Noto Sans SC', 'Microsoft YaHei', sans-serif";

  const lines = wrapText(ctx, share.content || "这条小鱼还没有写下内容。", 650);
  const visibleLines = lines.slice(0, 8);
  if (lines.length > visibleLines.length) {
    visibleLines[visibleLines.length - 1] = `${visibleLines[visibleLines.length - 1].slice(0, -1)}...`;
  }

  const lineHeight = 68;
  const textHeight = visibleLines.length * lineHeight;
  let textY = 620 - textHeight / 2;

  for (const line of visibleLines) {
    ctx.fillText(line, 125, textY);
    textY += lineHeight;
  }

  ctx.strokeStyle = "rgba(90, 68, 52, 0.18)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(125, 858);
  ctx.lineTo(775, 858);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#8f6544";
  ctx.font = "700 30px 'Noto Sans SC', 'Microsoft YaHei', sans-serif";
  ctx.fillText(`♡ ${share.likes}`, 125, 930);

  ctx.textAlign = "right";
  ctx.fillStyle = "#82644f";
  ctx.font = "500 26px 'Noto Sans SC', 'Microsoft YaHei', sans-serif";
  ctx.fillText(share.domain, 775, 930);

  ctx.textAlign = "center";
  ctx.fillStyle = "#9d7b61";
  ctx.font = "500 22px 'Noto Sans SC', 'Microsoft YaHei', sans-serif";
  ctx.fillText("把心事放进河里，也许会被温柔地看见。", width / 2, 1030);

  return canvas.toDataURL("image/png");
}

export function WallActions({ id, content, likes }: WallActionsProps) {
  const [reported, setReported] = useState(false);
  const [liked, setLiked] = useState(() => getLikedFish().has(id));
  const [likeCount, setLikeCount] = useState(likes);
  const [shareImage, setShareImage] = useState<string | null>(null);
  const [shareError, setShareError] = useState("");
  const [sharing, setSharing] = useState(false);
  const [reportSent, setReportSent] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [, startTransition] = useTransition();
  const share = buildShareCardData({ content, likes: likeCount });

  function handleLike() {
    if (liked) {
      return;
    }

    setLiked(true);
    setLikeCount((count) => count + 1);
    saveLikedFish(id);

    startTransition(() => {
      const formData = new FormData();
      formData.set("id", id);
      void likeFish(formData);
    });
  }

  function createShareImage() {
    if (sharing) {
      return;
    }

    setShareError("");
    setSharing(true);

    try {
      setShareImage(createShareCardImage(share));
    } catch {
      setShareError("分享图片生成失败，请稍后再试。");
    } finally {
      setSharing(false);
    }
  }

  function closeShareModal() {
    setShareImage(null);
    setShareError("");
  }

  function downloadShareImage() {
    if (!shareImage) {
      return;
    }

    const link = document.createElement("a");
    link.href = shareImage;
    link.download = "driftfish-share.png";
    link.click();
  }

  async function handleReport(reason: string) {
    if (reporting || reportSent) {
      return;
    }

    setReporting(true);
    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, reason }),
      });

      if (response.ok) {
        setReportSent(true);
      }
    } finally {
      setReporting(false);
    }
  }

  return (
    <div className="wall-actions">
      <button
        type="button"
        className={liked ? "like-button liked" : "like-button"}
        onClick={handleLike}
        title={liked ? "已经喜欢过了" : "喜欢"}
        aria-pressed={liked}
      >
        <Heart size={17} fill={liked ? "currentColor" : "none"} />
        {likeCount}
      </button>
      <button type="button" onClick={createShareImage} title="分享图片" disabled={sharing}>
        <Download size={16} />
        {sharing ? "生成中" : "分享图片"}
      </button>
      <button type="button" onClick={() => setReported(true)} title="举报" aria-label="举报">
        <Flag size={16} />
      </button>

      {reported ? (
        <div className="report-modal" role="dialog" aria-modal="true" aria-label="举报内容">
          <button type="button" className="modal-backdrop" aria-label="关闭举报" onClick={() => setReported(false)} />
          <div className="report-modal-panel">
            <button type="button" className="modal-close" aria-label="关闭" onClick={() => setReported(false)}>
              <X size={18} />
            </button>
            {reportSent ? (
              <div className="report-success" data-report-success="true">
                <Flag size={26} />
                <h2>已收到举报</h2>
                <p>这条小鱼会进入后台处理。</p>
                <button type="button" className="report-done" onClick={() => setReported(false)}>
                  好的
                </button>
              </div>
            ) : (
              <>
                <h2>举报这条小鱼</h2>
                <p>请选择一个原因，管理员会在后台看到。</p>
                <div className="report-options">
                  {reportReasons.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      data-report-reason={reason}
                      onClick={() => void handleReport(reason)}
                      disabled={reporting}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}

      {shareImage || shareError ? (
        <div className="share-modal" role="dialog" aria-modal="true" aria-label="分享图片预览">
          <button type="button" className="modal-backdrop" aria-label="关闭分享图片预览" onClick={closeShareModal} />
          <div className="share-modal-panel">
            <button type="button" className="modal-close" aria-label="关闭" onClick={closeShareModal}>
              <X size={18} />
            </button>
            <h2>分享图片</h2>
            {shareImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shareImage} alt="漂流鱼分享卡片" />
            ) : (
              <p>{shareError}</p>
            )}
            {shareImage ? (
              <button type="button" className="share-download" onClick={downloadShareImage}>
                <Download size={16} />
                下载 PNG
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
