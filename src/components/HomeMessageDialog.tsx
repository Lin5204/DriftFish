"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { MessageForm } from "./MessageForm";

export function HomeMessageDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("modal-open");

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("modal-open");
    };
  }, [open]);

  return (
    <>
      <button type="button" className="home-action-card" onClick={() => setOpen(true)}>
        <span className="home-action-fish" aria-hidden="true">
          <svg width="58" height="36" viewBox="0 0 58 36">
            <path d="M8 18 1 8v20z" fill="#ffb19d" stroke="#17130f" strokeWidth="3" strokeLinejoin="round" />
            <path
              d="M11 18c0-8 9-14 21-14 9 0 18 5 21 14-3 9-12 14-21 14-12 0-21-6-21-14z"
              fill="#ffb19d"
              stroke="#17130f"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M42 9v18" stroke="#17130f" strokeWidth="3" />
            <circle cx="25" cy="14" r="2.3" fill="#17130f" />
          </svg>
        </span>
        <span>
          <strong>投放小鱼</strong>
          <small>把你的心事放进河里</small>
        </span>
        <span className="home-action-arrow">→</span>
      </button>

      {open ? (
        <div className="message-modal" role="dialog" aria-modal="true" aria-label="投放小鱼">
          <button type="button" className="modal-backdrop" aria-label="关闭留言框" onClick={() => setOpen(false)} />
          <div className="modal-panel">
            <button type="button" className="modal-close" aria-label="关闭" onClick={() => setOpen(false)}>
              <X size={20} />
            </button>
            <MessageForm />
          </div>
        </div>
      ) : null}
    </>
  );
}
