"use client";

import { Heart, X } from "lucide-react";
import { useMemo, useState, useTransition } from "react";

import { likeFish } from "@/app/actions";
import { getLikedFish, saveLikedFish } from "@/lib/liked-fish";
import type { FishMessage } from "@/lib/types";
import { FishIcon } from "./FishIcon";

type RiverFishProps = {
  color: "yellow" | "pink" | "blue" | "green" | "purple";
  className: string;
  messages: Pick<FishMessage, "id" | "content" | "likes" | "created_at">[];
};

export function RiverFish({ color, className, messages }: RiverFishProps) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [likedOverrides, setLikedOverrides] = useState<Record<string, boolean>>({});
  const [likeOverrides, setLikeOverrides] = useState<Record<string, number>>({});
  const [, startTransition] = useTransition();
  const message = messages[index] ?? null;
  const hasMessages = messages.length > 0;
  const liked = message ? (likedOverrides[message.id] ?? getLikedFish().has(message.id)) : false;
  const likeCount = message ? (likeOverrides[message.id] ?? message.likes) : 0;

  const label = useMemo(() => {
    return hasMessages ? "捞起一条随机小鱼" : "还没有公开的小鱼";
  }, [hasMessages]);

  function openRandomMessage() {
    if (hasMessages) {
      setIndex(Math.floor(Math.random() * messages.length));
    }
    setOpen(true);
  }

  function handleLike() {
    if (!message || liked) {
      return;
    }

    setLikedOverrides((values) => ({ ...values, [message.id]: true }));
    setLikeOverrides((values) => ({ ...values, [message.id]: likeCount + 1 }));
    saveLikedFish(message.id);

    startTransition(() => {
      const formData = new FormData();
      formData.set("id", message.id);
      void likeFish(formData);
    });
  }

  return (
    <>
      <button type="button" className={`swimmer fish-button ${className}`} onClick={openRandomMessage} aria-label={label}>
        <FishIcon color={color} />
      </button>
      {open ? (
        <div className="fish-popover" role="dialog" aria-modal="false" aria-label="随机小鱼留言">
          <button type="button" className="fish-popover-close" aria-label="关闭" onClick={() => setOpen(false)}>
            <X size={16} />
          </button>
          <FishIcon color={color} size="md" />
          {message ? (
            <>
              <p>{message.content}</p>
              <button
                type="button"
                className={liked ? "popover-like liked" : "popover-like"}
                aria-pressed={liked}
                onClick={handleLike}
              >
                <Heart size={16} fill={liked ? "currentColor" : "none"} />
                {likeCount}
              </button>
            </>
          ) : (
            <p>这里还没有公开的小鱼。先投放一条，等管理员捞起吧。</p>
          )}
          {hasMessages ? (
            <button type="button" className="fish-popover-next" onClick={openRandomMessage}>
              再捞一条
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
