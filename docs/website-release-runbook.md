# 官网发布与恢复手册（本轮补充）

## 1. 发布前（本地/CI）

```bash
npm run check
node node_modules/tsx/dist/cli.mjs --test tests/*.test.ts
npm run verify:content
npm run build            # 无生产库；要求 SITE_URL 为公网 https 且 SITE_INDEXABLE=true，否则 ALLOW_NON_PUBLIC_BUILD=true
npm run verify:backend   # 隔离库；会跑迁移/六表 CRUD
node scripts/verify-release.mjs --base=http://127.0.0.1:3400
```

## 2. 发布后探针（A03）

```bash
node scripts/probe-monitor.mjs --base=https://zhz.flydao.top
# 持续观察（保留首次失败，JSONL 追加）：
node scripts/probe-monitor.mjs --base=https://zhz.flydao.top --watch --interval=300 --duration=3600
```

- 覆盖率：健康接口、中英文首页/产品/方案、校园专题与设备锚点、指南、案例、联系、关键图、sitemap、robots。
- 退出码非 0 表示存在失败；`firstFailure` 单独打印，不会被后续成功掩盖。
- 日志默认 `.local/probe-monitor.jsonl`，可 `--out` 指定。

## 3. 备份与恢复

```bash
npm run backup:media     # tar.gz + sha256，保留 30 天（BACKUP_KEEP_DAYS 可改）
node scripts/db-backup.mjs --out=backups
```

- 媒体恢复：`tar -xzf backups/zhz-media-<stamp>.tar.gz -C <站点根目录>`，先核对 `.sha256`。
- 数据库恢复：`node scripts/db-backup.mjs --restore --file=backups/zhz-<stamp>.dump --yes`，**只在临时库演练**，禁止直接覆盖正式库。
- 正式库与对象存储的加密/异地副本仍需在基础设施侧配置；本轮未做恢复演练（未执行）。

## 4. 咨询回访提醒（A02）

- 路由：`GET /api/cron/follow-ups`，`Authorization: Bearer $CRON_SECRET`。
- 条件：状态 new/working、`followUpAt <= now`、`reminderSentAt` 为空；成功后写 `reminderSentAt`。
- 依赖 `INQUIRY_WEBHOOK_URL`（可选 `INQUIRY_WEBHOOK_TOKEN`）；未配置时返回 `{disabled:true}` 且不写数据。
- 建议每日 09:00（北京时间）触发；与 `/api/cron/notifications` 分属不同任务。

## 5. 回滚

1. 代码：`git revert <commit>` 后按正常发布流程；本轮改动尚未提交。
2. 数据库：迁移 `20261212_161500_inquiry_modes` 的 `down()` 会先回填空姓名/留言再恢复 NOT NULL，并删除新增列与枚举；先备份再执行。
3. 媒体：用最近一次 `.tar.gz` 覆盖恢复；恢复前先另存当前目录。

## 6. 未执行/待外部验证

- 真实 webhook / 邮件渠道、正式库恢复演练、正式站发布。
- 正式站抓取与 AI 回答抽样（周检表已建，尚未执行）；Cloudflare 托管 robots 段需域名管理员调整（见下方核对）。
- 4 条真实提交 e2e（已有设备接入、三种留样方案、管理看演示指南、内勤处草稿与跟进）尚未编写执行。
- `verify:backend` 已于 2026-12-12 在本机用 embedded-postgres 启动（结果见 `.local/verify-backend.log` 与下方汇总）；`verify:release` 本地超时（原因见下）。
- 首页 CMS 轮播配置下的 4 条 e2e 断言与 CI（干净库）存在环境差异，需在 CI 环境复跑。

## 本地验收结果汇总（2026-12-12）

- `tsc --noEmit` 通过；`npm test` **98 passed / 0 failed**；`verify:content` **0 错误 0 警告**（products 35、solutions 10、cases 13、articles 17、图片 60、参数 35/35）。
- `ALLOW_NON_PUBLIC_BUILD=true next build --webpack` exit 0；`next start --port 3400` 后 `/api/health` 200。
- e2e：`school-day.spec.ts` **10 passed**（桌面/手机、无 JS、十问、首页块）；全量 `compact-site` 33 passed / 2 skipped / 9 failed，除 1 条已修正的区块数量断例外，其余 8 条均为本地 CMS 已配置导致的环境差异（详见 `docs/website-four-batches.md` 总验收行）。
- 断点：前台中英文 7 档 × 6 页共 84 组合、后台 3 档共 6 组合，横向溢出 0。
- 后台实测：D01 复制草稿、D02 上传摆正、D04/D06 版本面板与恢复、D05 发布检查、D09 经营数据、D03 只读英文对照均已用管理员会话核对；D07 仅单测映射，真实错误场景点击未完成。
- `verify:backend`：**PASS 9/9**（2026-12-12，embedded-postgres + 临时库）：空库迁移、种子/鉴权/CMS 权限与发布撤回、参数同步 dry-run 与受限 apply 及重跑、六个日常内容列表后台页、四种咨询回执、HTTP 持久化/跨 IP 幂等/冲突重试/独立配额/缺可信 IP、本地 webhook 成功失败重试与并发 cron 上限、设置 API 缓存失效、生产 HTTP 发布字段错误/图片路径/可见性/撤回。日志 `.local/verify-backend.log`。
- 尚未取得通过结论：`verify:release`（本地 3400 等待 `/solutions/school-food-safety` load 超时，需 CI 隔离浏览器重跑）、正式站发布与线上抓取实测。

## 本地验收限制（2026-12-12 实测）

- `ALLOW_NON_PUBLIC_BUILD=true node node_modules/next/dist/bin/next build --webpack` 通过（exit 0）。
- 生产构建产物可用 `next start --port 3400` 启动，`/api/health` 返回 200。
- `SMOKE_BASE_URL=http://127.0.0.1:3400 node scripts/verify-release.mjs` 在 `/solutions/school-food-safety` 等待 `load` 事件超时（本机沙箱内外部资源阻塞），未取得通过结论；重跑前建议先确认浏览器可加载第三方资源，或使用 CI 的隔离浏览器环境。
- `verify:backend` 需要隔离数据库与已执行迁移，本次未跑。

## 线上抓取核对（2026-12-12，只读）

- `curl -A Baiduspider https://zhz.flydao.top/solutions/school-food-safety`、GPTBot、Googlebot 均返回 200；`/sitemap.xml` 200。
- 线上 `robots.txt` 先输出 Cloudflare 托管段，其中 Baiduspider、Bytespider 与 GPTBot/ClaudeBot/CCBot/Google-Extended 均为 `Disallow: /`，应用自身的 KimiBot 等分组与 Sitemap 在其后。
- 处理建议：在 Cloudflare 的 AI 爬虫/机器人控制中放行 Baiduspider 与 Bytespider（搜索抓取），保留训练类爬虫拦截；改动后用目标 UA 或 Search Console 的 robots 测试器复核 `/solutions/school-food-safety`、`/support/school-kitchen` 与 `/sitemap.xml`。此项未在本地代码范围，需域名管理员确认。
