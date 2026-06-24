# DriftFish 漂流鱼

DriftFish 是一个匿名留言与公开留言墙网站。访客可以把一句不方便当面说的话投进“河里”，管理员审核后，留言才会出现在公开留言墙和首页随机小鱼中。

## 功能概览

- 首页 `/`：品牌首页、河流动画、投放小鱼弹窗、点击小鱼随机查看公开留言。
- 公开留言墙 `/wall`：查看已公开留言、点赞、举报、生成分享图片。
- 管理后台 `/admin`：固定密码登录、待审核、已公开、举报内容、数据统计、设置说明。
- 数据策略：所有新留言默认 `pending`，管理员公开后才进入公开页面。
- 防刷限制：1 分钟最多 3 条，10 分钟最多 3 条，每天最多 20 条。

## 技术栈

- Next.js App Router
- React + TypeScript
- Supabase PostgreSQL
- Vercel
- Vitest + ESLint

## 本地开发

安装依赖：

```bash
npm install
```

启动开发服务器：

```bash
npm run dev
```

打开：

```text
http://127.0.0.1:3000
```

本地没有配置 Supabase 时，项目会使用 `.driftfish-local/data.json` 作为开发数据源。该目录已被 `.gitignore` 忽略，不应提交。

本地后台默认密码：

```text
driftfish
```

## 环境变量

生产环境必须配置以下变量：

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_xxx
ADMIN_PASSWORD=your-admin-password
ADMIN_SESSION_SECRET=your-random-session-secret
```

说明：

- `NEXT_PUBLIC_SUPABASE_URL` 只能填写 Supabase 项目基础 URL，不要带 `/rest/v1`。
- `SUPABASE_SERVICE_ROLE_KEY` 使用 Supabase API Keys 页面里 Secret keys 的 `sb_secret...`，不要使用 publishable/anon key。
- `ADMIN_PASSWORD` 是 `/admin` 登录密码，不要使用变量名本身。
- `ADMIN_SESSION_SECRET` 建议使用 32 字节以上随机字符串。

生成 session secret：

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Supabase 初始化

1. 创建 Supabase 项目。
2. 打开 SQL Editor。
3. 粘贴并执行：

```text
supabase/schema.sql
```

执行后应存在：

- `messages`
- `reports`
- `message_likes`
- `like_message_once(uuid, text)`

Schema 会开启 RLS，并只允许 `service_role` 操作表。应用服务端通过 `SUPABASE_SERVICE_ROLE_KEY` 访问数据库。

## Vercel 部署

1. 将代码推送到 GitHub。
2. 在 Vercel 导入仓库。
3. Framework 使用 Next.js 默认配置。
4. 配置生产环境变量。
5. Redeploy。

部署后检查：

- `/` 首页可打开并能提交留言。
- Supabase `messages` 表出现 `pending` 留言。
- `/admin` 可登录并看到待审核留言。
- 公开后 `/wall` 可看到留言。
- 点赞、举报、分享图片功能可用。

## 常用命令

```bash
npm run lint
npm test
npm run build
npm run start
```

## 数据表摘要

`messages`

- 留言内容、状态、点赞数、创建时间、匿名指纹。
- 状态包括 `pending`、`approved`、`rejected`。

`reports`

- 举报记录，关联留言和举报原因。

`message_likes`

- 点赞去重记录，基于留言 ID 和匿名指纹唯一约束。

## 注意事项

- 不要提交 `.env*`、`.driftfish-local/`、`.next-dev.*.log`、`qa-*.png`。
- 不要把 `SUPABASE_SERVICE_ROLE_KEY` 发到聊天、截图或 GitHub。
- 修改 Vercel 环境变量后必须 Redeploy 才会生效。
