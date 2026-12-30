# 童学冒险岛（ibook）

一至六年级语文 / 数学 / 英语闯关学习游戏：**98 个科目岛、821 关、16,420 道带解析的精选题**（每关题池 20 题、组卷抽 10 题），覆盖统编 / 沪教 / 人教（PEP）/ 北师大 / 苏教 / 外研等教材版本，每单元附核心知识点。

- 网页版：https://www.hikid.org（Next.js 16 + React 19 + Prisma/Postgres，`src/`）
- 微信小程序伴侣端：`miniprogram/`（题库经 `/api/mp/manifest` + `/api/mp/bank` 按科下发、版本哈希增量缓存；知识点区为 tx2 主端专属，伴侣端刻意不展示）
- 云端账号与存档：统一账号（微信 / 用户名密码 / 绑定码 / 扫码），双端同一份云端进度；管理后台 `/admin`

## 本地开发

```bash
bun install
cp .env.example .env   # 填 DATABASE_URL / DIRECT_URL / ADMIN_SESSION_SECRET 等
bun run db:push        # 建表
bun prisma/seed.mjs    # 播种初始管理员（未设 ADMIN_INITIAL_PASSWORD 时随机口令打印一次）
bun run dev
```

生产部署见 `deploy/setup-server.sh`（服务器一键初始化）与 `.env.example` 注释。
注意：生产必须配置 `ADMIN_SESSION_SECRET`，未配置时管理后台拒绝登录（fail-closed）。

## 校验（改题库/知识点后必跑）

```bash
bun run check:bank     # 题库体检 + 知识点审计 + 知识地图 tab 测试
bun run typecheck      # tsc --noEmit（需先 prisma generate）
bun run lint
```

题库数据在 `src/lib/bank-*.ts`（一科一文件）；首屏只常驻科目元数据
（`src/lib/subjects-meta.ts`），题目按科懒加载分片（`src/lib/bank-loader.ts`），
单元知识点在 `src/lib/bank-knowledge.ts`（仅服务端，经 `/api/web/knowledge` 按科下发）。
新增科目或改单元信息后跑 `bun tools/gen_subjects_meta.mjs` 重新生成元数据与加载器
（`check:bank` 会校验一致性）。`tools/` 下是可复跑的体检/校验脚本
与历史扩题、修复脚本（一次性脚本使命已完成，勿重复执行带快照断言的 fix_*）。

## 已知待办（2026-12-30 审计）

- 依赖瘦身：脚手架残留的未用依赖与 38 个未引用 shadcn ui 组件待清理；
  清理后关闭 `next.config.ts` 的 `ignoreBuildErrors`、开启 `reactStrictMode`。
- 无 CI：建议加 GitHub Actions 跑 `check:bank` + typecheck + lint。
