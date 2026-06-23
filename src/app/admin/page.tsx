import { cookies } from "next/headers";
import Link from "next/link";
import {
  BarChart3,
  Bell,
  CheckSquare,
  Inbox,
  LogOut,
  MoreHorizontal,
  Settings,
  ShieldCheck,
} from "lucide-react";

import { adminLogout, batchSetFishStatus, removeFish, setFishStatus } from "@/app/actions";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { FishIcon } from "@/components/FishIcon";
import { isAdminSessionValueValid } from "@/lib/admin-session";
import { ADMIN_COOKIE } from "@/lib/env";
import { getAdminMessages, getReports, getStats } from "@/lib/fish-data";
import type { FishMessage, FishReport, Stats } from "@/lib/types";

const colors = ["pink", "blue", "yellow", "green", "purple"] as const;
const tabs = ["pending", "approved", "reports", "stats", "settings"] as const;
type AdminTab = (typeof tabs)[number];

type AdminPageProps = {
  searchParams?: Promise<{ tab?: string }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const cookieStore = await cookies();
  const authed = isAdminSessionValueValid(cookieStore.get(ADMIN_COOKIE)?.value);

  if (!authed) {
    return (
      <main className="admin-login-shell">
        <AdminLoginForm />
      </main>
    );
  }

  const params = await searchParams;
  const activeTab = normalizeTab(params?.tab);
  const [pending, approved, reports, stats] = await Promise.all([
    getAdminMessages("pending"),
    getAdminMessages("approved"),
    getReports(),
    getStats(),
  ]);

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/" className="brand compact">
          <FishIcon color="yellow" size="sm" />
          <span>
            漂流鱼
            <small>管理后台</small>
          </span>
        </Link>
        <nav>
          <AdminNavItem tab="pending" activeTab={activeTab} count={pending.length} icon={<Inbox size={18} />}>
            待审核
          </AdminNavItem>
          <AdminNavItem tab="approved" activeTab={activeTab} count={approved.length} icon={<ShieldCheck size={18} />}>
            已公开
          </AdminNavItem>
          <AdminNavItem tab="reports" activeTab={activeTab} count={reports.length} icon={<Bell size={18} />}>
            举报内容
          </AdminNavItem>
          <AdminNavItem tab="stats" activeTab={activeTab} icon={<BarChart3 size={18} />}>
            数据统计
          </AdminNavItem>
          <AdminNavItem tab="settings" activeTab={activeTab} icon={<Settings size={18} />}>
            设置
          </AdminNavItem>
        </nav>
        <form action={adminLogout}>
          <button className="logout-button" type="submit">
            <LogOut size={16} />
            退出登录
          </button>
        </form>
      </aside>

      <section className="admin-content">
        <AdminTabContent
          activeTab={activeTab}
          pending={pending}
          approved={approved}
          reports={reports}
          stats={stats}
        />
      </section>
    </main>
  );
}

function AdminNavItem({
  tab,
  activeTab,
  count,
  icon,
  children,
}: {
  tab: AdminTab;
  activeTab: AdminTab;
  count?: number;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link href={`/admin?tab=${tab}`} className={activeTab === tab ? "active" : undefined}>
      {icon}
      {children}
      {typeof count === "number" ? <b>{count}</b> : null}
    </Link>
  );
}

function AdminTabContent({
  activeTab,
  pending,
  approved,
  reports,
  stats,
}: {
  activeTab: AdminTab;
  pending: FishMessage[];
  approved: FishMessage[];
  reports: FishReport[];
  stats: Stats;
}) {
  if (activeTab === "approved") {
    return (
      <>
        <AdminTopline title="已公开" description="这些小鱼已经出现在留言墙" activeTab={activeTab} />
        <StatsRow stats={stats} />
        <section className="review-list">
          {approved.length ? (
            approved.map((message, index) => (
              <PublishedRow key={message.id} message={message} color={colors[index % colors.length]} />
            ))
          ) : (
            <div className="empty-state slim">还没有公开的小鱼。</div>
          )}
        </section>
      </>
    );
  }

  if (activeTab === "reports") {
    return (
      <>
        <AdminTopline title="举报内容" description="被举报的小鱼会汇总在这里" activeTab={activeTab} />
        <StatsRow stats={stats} />
        <section className="review-list">
          {reports.length ? (
            reports.map((report) => <ReportRow key={report.id} report={report} />)
          ) : (
            <div className="empty-state slim">暂时没有举报内容。</div>
          )}
        </section>
      </>
    );
  }

  if (activeTab === "stats") {
    return (
      <>
        <AdminTopline title="数据统计" description="看看这条河今天流过了多少小鱼" activeTab={activeTab} />
        <section className="stats-row stats-row-large">
          <Stat label="总留言" value={stats.total} />
          <Stat label="今日留言" value={stats.today} />
          <Stat label="公开留言" value={stats.approved} />
          <Stat label="点赞总数" value={stats.likes} />
          <Stat label="举报总数" value={stats.reports} />
        </section>
      </>
    );
  }

  if (activeTab === "settings") {
    return (
      <>
        <AdminTopline title="设置" description="第一版保持克制，只展示当前运行方式" activeTab={activeTab} />
        <section className="settings-panel">
          <div>
            <strong>后台登录</strong>
            <span>本地开发默认密码为 driftfish；生产环境请配置 ADMIN_PASSWORD。</span>
          </div>
          <div>
            <strong>数据来源</strong>
            <span>未配置 Supabase 时使用本地 .driftfish-local；配置后自动切换 Supabase。</span>
          </div>
          <div>
            <strong>公开规则</strong>
            <span>所有留言默认进入待审核，只有点击公开后才会进入留言墙。</span>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <AdminTopline title="待审核" description="这些小鱼正在等你捞起" activeTab={activeTab}>
        <form id="pending-bulk-form" action={batchSetFishStatus} className="bulk-form">
          <button name="status" value="approved" type="submit">
            批量公开
          </button>
          <button name="status" value="rejected" type="submit">
            批量拒绝
          </button>
        </form>
      </AdminTopline>
      <StatsRow stats={stats} />
      <section className="review-list">
        {pending.length ? (
          pending.map((message, index) => (
            <ReviewRow
              key={message.id}
              message={message}
              color={colors[index % colors.length]}
              bulkFormId="pending-bulk-form"
            />
          ))
        ) : (
          <div className="empty-state slim">暂时没有待审核的小鱼。</div>
        )}
      </section>
    </>
  );
}

function AdminTopline({
  title,
  description,
  activeTab,
  children,
}: {
  title: string;
  description: string;
  activeTab: AdminTab;
  children?: React.ReactNode;
}) {
  return (
    <div className="admin-topline">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="admin-tools">
        {children}
        <Link href={`/admin?tab=${activeTab}`}>刷新</Link>
      </div>
    </div>
  );
}

function StatsRow({ stats }: { stats: Stats }) {
  return (
    <section className="stats-row">
      <Stat label="总留言" value={stats.total} />
      <Stat label="今日留言" value={stats.today} />
      <Stat label="公开留言" value={stats.approved} />
      <Stat label="点赞总数" value={stats.likes} />
      <Stat label="举报总数" value={stats.reports} />
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function ReviewRow({
  message,
  color,
  bulkFormId,
}: {
  message: FishMessage;
  color: "pink" | "blue" | "yellow" | "green" | "purple";
  bulkFormId: string;
}) {
  return (
    <article className="review-row">
      <label className="row-check">
        <input form={bulkFormId} type="checkbox" name="ids" value={message.id} />
        <CheckSquare size={18} />
      </label>
      <FishIcon color={color} size="sm" />
      <p>{message.content}</p>
      <time>{formatRelative(message.created_at)}</time>
      <span>IP: {message.ip_hash.slice(0, 7)}</span>
      <form action={setFishStatus}>
        <input type="hidden" name="id" value={message.id} />
        <button name="status" value="approved" type="submit" className="approve">
          公开
        </button>
      </form>
      <form action={setFishStatus}>
        <input type="hidden" name="id" value={message.id} />
        <button name="status" value="rejected" type="submit">
          拒绝
        </button>
      </form>
      <form action={removeFish}>
        <input type="hidden" name="id" value={message.id} />
        <button type="submit" className="icon-button" aria-label="删除">
          <MoreHorizontal size={18} />
        </button>
      </form>
    </article>
  );
}

function PublishedRow({ message, color }: { message: FishMessage; color: "pink" | "blue" | "yellow" | "green" | "purple" }) {
  return (
    <article className="review-row">
      <ShieldCheck size={18} className="checkbox-icon" />
      <FishIcon color={color} size="sm" />
      <p>{message.content}</p>
      <time>{formatRelative(message.created_at)}</time>
      <span>♡ {message.likes}</span>
      <form action={setFishStatus}>
        <input type="hidden" name="id" value={message.id} />
        <button name="status" value="pending" type="submit">
          隐藏
        </button>
      </form>
      <form action={removeFish}>
        <input type="hidden" name="id" value={message.id} />
        <button type="submit">删除</button>
      </form>
    </article>
  );
}

function ReportRow({ report }: { report: FishReport }) {
  return (
    <article className="review-row report-row">
      <Bell size={18} className="checkbox-icon" />
      <FishIcon color="purple" size="sm" />
      <p>{report.messages?.content ?? "这条小鱼已不存在。"}</p>
      <time>{formatRelative(report.created_at)}</time>
      <span>原因：{report.reason}</span>
      {report.messages?.id ? (
        <form action={removeFish}>
          <input type="hidden" name="id" value={report.messages.id} />
          <button type="submit">删除小鱼</button>
        </form>
      ) : null}
    </article>
  );
}

function normalizeTab(tab?: string): AdminTab {
  return tabs.includes(tab as AdminTab) ? (tab as AdminTab) : "pending";
}

function formatRelative(value: string) {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 60_000));
  if (minutes < 60) {
    return `${minutes} 分钟前`;
  }
  return `${Math.round(minutes / 60)} 小时前`;
}
