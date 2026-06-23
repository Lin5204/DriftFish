"use client";

import { SendHorizontal } from "lucide-react";
import { useActionState, useState } from "react";

import { submitFish } from "@/app/actions";
import { FishIcon } from "./FishIcon";

export function MessageForm() {
  const [state, formAction, pending] = useActionState(submitFish, null);
  const [content, setContent] = useState("");
  const isReleased = Boolean(state?.ok);

  return (
    <form action={formAction} className="message-card">
      {isReleased ? <FishIcon color="pink" size="md" className="release-fish" /> : null}
      <label className="form-title" htmlFor="content">
        <FishIcon color="pink" size="sm" />
        <span>有什么想悄悄告诉我的吗？</span>
      </label>
      <div className="textarea-wrap">
        <textarea
          id="content"
          name="content"
          maxLength={200}
          onChange={(event) => setContent(event.target.value)}
          placeholder="写下你的悄悄话..."
        />
        <span>{content.length}/200</span>
      </div>
      <button className="primary-button" type="submit" disabled={pending}>
        <FishIcon color="pink" size="sm" />
        <span>{pending ? "投放中..." : "投放小鱼"}</span>
        <SendHorizontal size={18} />
      </button>
      <p className={state?.ok ? "form-note success" : "form-note"}>{state?.message ?? "匿名留言，没人知道你是谁"}</p>
    </form>
  );
}
