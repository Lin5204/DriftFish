import Link from "next/link";
import { Lock } from "lucide-react";

import { FishIcon } from "@/components/FishIcon";
import { HomeMessageDialog } from "@/components/HomeMessageDialog";
import { RiverFish } from "@/components/RiverFish";
import { getApprovedMessages, getRandomApprovedMessage } from "@/lib/fish-data";

export const dynamic = "force-dynamic";

const riverFish = [
  { color: "pink", className: "fish-a" },
  { color: "yellow", className: "fish-b" },
  { color: "blue", className: "fish-c" },
  { color: "green", className: "fish-d" },
  { color: "purple", className: "fish-e" },
  { color: "pink", className: "fish-f" },
  { color: "blue", className: "fish-g" },
  { color: "yellow", className: "fish-h" },
] as const;

export default async function Home() {
  const [randomMessage, approvedMessages] = await Promise.all([getRandomApprovedMessage(), getApprovedMessages(24)]);

  return (
    <main className="home-shell">
      <header className="site-header">
        <Link href="/" className="brand">
          <FishIcon color="yellow" size="md" />
          <span>
            <strong>漂流鱼</strong>
            <small>DriftFish</small>
          </span>
        </Link>
        <Link className="admin-link" href="/admin">
          <Lock size={17} />
          管理员登录
        </Link>
      </header>

      <section className="hero-grid hero-grid-landing">
        <div className="hero-copy">
          <h1>
            有些话，
            <br />
            不方便当面说。
          </h1>
          <div className="smile">◡̈</div>
          <p>把心事放进河里吧。</p>
        </div>
      </section>

      <section className="river-section">
        <div className="river" aria-label="点击小鱼随机捞起一条留言">
          <div className="wave wave-one" aria-hidden="true" />
          <div className="wave wave-two" aria-hidden="true" />
          <div className="wave wave-three" aria-hidden="true" />
          {riverFish.map((fish) => (
            <RiverFish key={fish.className} color={fish.color} className={fish.className} messages={approvedMessages} />
          ))}
        </div>
      </section>

      <section className="home-actions" aria-label="快捷入口">
        <HomeMessageDialog />
        <span className="home-action-divider" />
        <Link href="/wall" className="home-action-card">
          <FishIcon color="blue" size="lg" />
          <span>
            <strong>去公开留言墙看看</strong>
            <small>看看别人捞起了哪些小鱼</small>
          </span>
          <span className="home-action-arrow">→</span>
        </Link>
      </section>

      <section className="caught-card">
        <span>最近被捞起的小鱼</span>
        <p>{randomMessage?.content ?? "这里还没有鱼。成为第一位投放小鱼的人吧。"}</p>
      </section>
    </main>
  );
}
