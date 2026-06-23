import Link from "next/link";
import { ArrowDown, ChevronDown } from "lucide-react";

import { FishIcon } from "@/components/FishIcon";
import { WallActions } from "@/components/WallActions";
import { getApprovedMessages } from "@/lib/fish-data";

export const dynamic = "force-dynamic";

const fishColors = ["pink", "blue", "green", "yellow", "purple"] as const;

export default async function WallPage() {
  const messages = await getApprovedMessages(12);

  return (
    <main className="page-shell panel-page">
      <header className="mini-header">
        <Link href="/" className="brand compact">
          <FishIcon color="yellow" size="sm" />
          <span>漂流鱼</span>
        </Link>
        <Link className="pill-button active" href="/">
          公开留言墙
        </Link>
      </header>

      <section className="wall-heading">
        <h1>公开留言墙</h1>
        <p>这些话，曾被捞起</p>
        <button className="select-button">
          最新
          <ChevronDown size={14} />
        </button>
      </section>

      {messages.length ? (
        <section className="wall-grid">
          {messages.map((message, index) => (
            <article className="fish-card" key={message.id}>
              <FishIcon color={fishColors[index % fishColors.length]} size="md" />
              <p>{message.content}</p>
              <WallActions id={message.id} content={message.content} likes={message.likes} />
              <time>{formatTime(message.created_at)}</time>
            </article>
          ))}
        </section>
      ) : (
        <section className="empty-state">
          <FishIcon color="blue" size="lg" />
          <p>这里还没有公开的小鱼。</p>
          <Link href="/">成为第一位投放小鱼的人吧。</Link>
        </section>
      )}

      <button className="load-more">
        加载更多
        <ArrowDown size={16} />
      </button>
    </main>
  );
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
