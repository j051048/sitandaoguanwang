# 部署与验收

本文件对应当前仓库版本（`main`，2026-12-11）。正式发布前使用新的构建产物；本地测试通过不代表已部署到线上。

## 当前版本范围

- 技术栈：Next.js 16.5.1、Payload CMS 3.94.2、React 19.3.1、PostgreSQL（生产建议 18）。
- 官网包含校园食安专题 `/solutions/school-food-safety`（英文 `/en/solutions/school-food-safety`），以及产品、解决方案、案例、洞察、联系、隐私、搜索、比较等原有路由。
- 后台为 V2 四分区导航：工作台；内容（产品/文章/方案/案例/资料/图片）；协作（审核/客户咨询/跟进单）；工具（网站体检/写稿助手/账号/公司信息/资料库/操作记录/体检记录）。
- 数据库迁移共 6 个：`initial`、`review_workflow`、`third_batch`、`review_version`、`security_schema`、`home_highlights`。
- 代码基线：`87f4d6c feat: 增加学校食堂操作指南与校园食安监督入口`，另有未提交的首页轮播 CMS/学校选型入口改动。

## 环境配置

| 变量 | 作用 |
| --- | --- |
| `DATABASE_URL` | 正式 CMS 数据库。未设置时是明确的静态展示模式，咨询提交关闭；已设置但不可达时不再恢复初始种子内容。 |
| `PAYLOAD_SECRET` | 至少 32 字符的随机会话与 IP 摘要密钥；缺失时咨询返回统一 503。 |
| `NEXT_PUBLIC_SITE_URL` | 正式站点源地址。影响 canonical、sitemap、hreflang；必须在构建时设置。 |
| `SITE_INDEXABLE=true` | 正式站允许收录；预览保持 false。修改后重新构建。 |
| `INQUIRY_TRUSTED_PROXY_HEADER` | 自托管生产环境的单地址可信 IP 头，例如 `x-real-ip`。代理必须覆盖该头，Node 只能由此代理访问。缺失或请求值无效时咨询 503，不再共用全站额度。 |
| `BLOB_READ_WRITE_TOKEN` | Vercel 持久文件存储。自托管可使用持久卷上的 media 目录。 |
| `INQUIRY_WEBHOOK_URL` / `INQUIRY_WEBHOOK_TOKEN` | 可选通知接口及认证。未配置时咨询仍入库，通知为 disabled。 |
| `CRON_SECRET` | 咨询重试、回访提醒与定时发布接口的 Bearer 密钥。 |
| `SCHEDULED_PUBLISH_ENABLED=true` | 开启自托管定时发布循环；关闭时到点稿件保持草稿。 |
| `ANALYTICS_PROVIDER` / `ANALYTICS_SITE_ID` / `ANALYTICS_API_TOKEN` | 访问统计来源，可选 `plausible` 或 `umami`；缺失时工作台只显示配置清单。 |
| `ANALYTICS_API_URL` / `ANALYTICS_TIMEZONE` | Umami 自托管地址；统计时区，默认 `Asia/Shanghai`。 |
| `AI_ASSISTANT_ENABLED=true` / `AI_DATA_POLICY_APPROVED=true` | 两者同时为 true 才允许 AI 草稿；未配置时不调用外部模型。 |
| `AI_MODEL_BASE_URL` / `AI_MODEL_API_KEY` / `AI_MODEL_NAME` | OpenAI 兼容模型端点和模型名，密钥只放密钥管理。 |
| `HEALTHCHECK_URL` / `ALERT_WEBHOOK_URL` | 健康检查地址；失败时可选告警 webhook。 |
| `BACKUP_DIR` / `PG_BIN` | 备份输出目录；与数据库同主版本的 PostgreSQL 客户端目录。 |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | 空库首次初始化管理员，密码至少 14 字符。 |

Vercel 使用平台覆盖的 `x-vercel-forwarded-for`，无需自托管代理头。自托管示例：

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

若还有 CDN 或多级代理，先在入口代理配置可信来源与真实 IP 恢复，再输出单个客户地址。不能直接信任任意客户端传入的 X-Forwarded-For 链；也不要通过伪造 VERCEL 环境标记绕过配置。生产 Node 默认仅监听 127.0.0.1。

## 空库首次部署

安装满足 `package.json` 要求的 Node.js（`^22.23.5 || ^24.22.3 || >=26.13.1`，CI 用 22.23.5），配置环境后，始终以 `NODE_ENV=production` 执行生产迁移和种子操作。仓库已提交初始迁移与 schema 快照。

```powershell
npm ci
$env:NODE_ENV = 'production'
npm run migrate
npm run seed
npm run verify:content
npm test
npm run build
npm run start -- --port 3000
```

`npm run build` 在配置了数据库时会检查日常内容涉及的主表、草稿版本列、媒体和文档锁字段。可用 `npm run check:cms-schema` 单独执行这项只读检查。无 DATABASE_URL 或本地静态预览时，脚本仍要求 `NEXT_PUBLIC_SITE_URL` 为公开 https 且 `SITE_INDEXABLE=true`；仅本地预览可显式设置 `ALLOW_NON_PUBLIC_BUILD=true`。

如果后台有侧栏、右侧列表空白，先在**正在提供服务的实例**上用它实际连接的数据库运行 `npm run check:cms-schema` 和 `npx payload migrate:status`。五类内容主表的 `review_fingerprint`、`last_edited_by_id` 及版本表对应列由 `20261206_220000_review_version` 添加。确认该迁移待执行并完成备份与预演后，用 `NODE_ENV=production` 运行 `npm run migrate`，再次检查字段。若迁移记录显示已执行而字段仍缺失，先核对连接的数据库和 schema。已有内容的库无需重新 seed。恢复后用员工账号逐一从侧栏进入各栏目，打开已有记录或新建表单。

已有业务数据库需先备份并检查迁移记录。初始迁移用于空 schema；不要在已有开发 push 表结构的库中盲目运行初始 CREATE TABLE。此类库应先核对 schema 并建立经过审核的迁移基线。后续 CMS 字段变化使用 `npm run migrate:create -- 名称`，审查迁移后应用。

第三批新增迁移（线索、知识库、SEO 检查、操作日志、定时发布字段）已与 review_workflow 同一迁移批次注册。`npm run migrate:down` 会整批回退，不能只回退第三批；正式回滚优先恢复上线前备份。迁移必须先在生产预演库执行并核对，再应用到正式库。

`npm run seed` 不覆盖已有内容。此次从已有正文补充的产品参数，已有库应使用专用同步命令：

```powershell
# 设置 PRODUCT_SYNC_ADMIN_EMAIL / PRODUCT_SYNC_ADMIN_PASSWORD 为现有管理员凭证
npm run sync:parameters             # 默认只预览；检查报告
npm run sync:parameters -- --apply   # 仅填原文完全匹配且参数为空的产品
```

同步必须真实管理员登录，保留文档锁与并发检查；已被运营修改的原文、已有参数、存在并发改动的记录会跳过。同步 CLI 没有 Next 请求上下文，完成后重新构建/重启前台以刷新缓存。原始依据及尚待公司确认的规格见 [参数复核记录](product-parameter-review.md)。

## 缓存、故障和内容撤下

- 无数据库配置：内置公开内容用于静态展示。
- 配置数据库且读取成功：使用 CMS，空目录同样有效；不会将全部撤稿当成故障恢复旧内容。
- 数据库故障：隐藏动态目录与无法验证的联系方式，显示暂不可用提示；探测冷却 30 秒后重新连接。
- 正常目录缓存 revalidate 30 秒、expire 300 秒。产品、方案、案例、文章、资料、媒体和站点设置保存/删除立即失效 catalog 标签。
- 媒体 URL 带更新时间参数，替换同名文件后重新请求新图；static `/images/` 文件仍需使用新文件名或清理部署缓存。
- 站点设置是中英文页脚、联系页、咨询成功提示和下载摘要的统一来源。已知默认公司信息可显示英文；自定义编辑值会原样同步，避免被旧常量覆盖。

## 咨询和自动通知

咨询经过同源、格式、字段和大小检查；按可信 IP 的 HMAC 摘要每小时最多 5 条。不同客户独立计数，相同 requestId 的相同内容只保存一次，改变已提交内容返回 409。

通知先入库，再通过 Next after 执行。立即通知与重试共用数据库锁，发送前记录尝试次数，最多尝试 5 次。接收端必须按 `Idempotency-Key` 去重；网络超时场景无法仅靠发送端保证恰好一次。

**自托管：** `npm run start` 会在配置 webhook 和 CRON_SECRET 后自动启动两个独立的定时任务，每两分钟分别执行新咨询重试和到期回访检查，与 Web 服务共同退出。进程管理器应管理这一 npm start 入口。多实例由数据库锁避免重复发送；若直接运行 next start，则需自己安排以下任务。

**Vercel 或其他托管：** 平台不运行自托管常驻循环。应在部署平台或已有的外部调度服务中每两分钟调用：

```text
GET https://正式域名/api/cron/notifications
Authorization: Bearer <CRON_SECRET>

GET https://正式域名/api/cron/follow-ups
Authorization: Bearer <CRON_SECRET>
```

调度频率须符合平台套餐限制。密钥保存在调度服务的 secret 配置中，不放 URL 或公开仓库。新咨询重试接口返回 processed/results；401 表示密钥错误，503 表示暂时无法重试。每批处理最旧的 5 条待通知/失败记录，距上次尝试至少两分钟。超过上限需运营介入；配置 webhook 后，旧 disabled 记录需在后台有意改为 pending 才补发。

**通知模板兼容性**　上线前调整接收端。新咨询和重试仅含 `reference`、`mode`、`intent`、`createdAt`、`adminPath`。回访按单发送，`kind=follow-up`、`count=1`，`items[0]` 仅含 `reference`、`mode`、`status`、`followUpAt`、`adminPath`。请用预设官网域名拼接相对路径，详情由员工登录后查看。模板请移除主题、摘要、客户原话、负责人及旧的站点字段。通知地址必须直接返回 2xx，不跟随跳转。

**回访调度**　只处理已到期、未完成且未标无效的咨询。备注或时区表示变化不重发。改期后按新时间提醒，取消则不发。旧记录的提醒时间早于当前计划时会补发。每条成功后单独登记，失败返回 503 并在下轮重试。接收端应持久化处理过的 `Idempotency-Key`，按咨询编号去重新咨询，按咨询 ID 与计划时刻的组合键去重回访。网络中断可能导致同一次业务通知被重复投递。上线前核对积压的过期安排，已处理的请标为完成。

验收应让测试接收端先返回失败、随后恢复，确认后台由 failed 转 sent，计数增加且无重复业务处理。不要向真实客户发送测试通知。

## 定时发布

定时发布默认关闭。启用前先执行 `20261212_233000_english_drafts` 及之前的迁移。该迁移在产品、方案、文章、案例和对应的版本表新增可空英文标题、简介和正文，旧译文继续回退到站点语言包。回滚应用可保留新增列，执行 down 会删除已经录入的英文，请先备份。

管理员和审核员可凭资料依据手动发布，编辑可保存草稿并送审。定时发布额外要求草稿已到预约时间，审核人、审核时间、已通过状态及本版内容指纹都有效。产品需有封面，案例需填写授权依据。变更内容会使原审核和预约失效。仅调整时间不改变内容指纹。旧稿没有指纹时请重新送审，不能直接沿用旧审核。恢复历史记录会在原稿件下生成新草稿，请重新检查英文内容、关联和授权。

- 自托管：`SCHEDULED_PUBLISH_ENABLED=true` 后，`npm run start` 每分钟调用 `/api/cron/publish`。
- Vercel 或外部调度：每 1 分钟调用以下接口，密钥放调度 secret：

```text
GET https://正式域名/api/cron/publish
Authorization: Bearer <CRON_SECRET>
```

接口用数据库锁防并发，每类单批最多 10 条；发布成功清空 `publishAt`，失败累计 `publishAttempts` 并保存 `lastPublishError`。失败只写草稿版本，不覆盖公开主表。时间按数据库中的绝对时间判断，界面按浏览器时区显示。重复调用不会重复发布已发布稿件。连续失败 5 次后清空预约。修正后请重新核对审核和预约或手动发布，运营应查看 `publishAttempts`/`lastPublishError`。

## SEO、知识库与 AI

- `/admin/seo` 检查代表页面或问题测试页，结果写入 `seo-audits`；检查通过不代表搜索引擎已收录。
- 知识库分 public/internal/confidential：匿名仅 public，员工 public+internal，管理员全部。公开接口 `/api/public-knowledge` 不返回正文或内部备注；内部资料不得放入公开页面、Sitemap 或搜索。
- AI 助手仅在 `AI_ASSISTANT_ENABLED=true`、`AI_DATA_POLICY_APPROVED=true` 且模型配置齐全时调用外部服务；只把 public/internal 且“允许用于 AI 草稿”的资料作为上下文。生成结果是 articles 草稿，必须补来源并人工核对；即使当前允许直接发布，也建议走审核后再发布。未配置时返回 503 和缺失变量名，不产生模拟内容。

## 健康检查、日志与备份

- `GET /api/health` 检查数据库；失败返回 503。`node scripts/healthcheck.mjs` 可供外部监控调用，失败时可向 `ALERT_WEBHOOK_URL` 发告警。
- 操作日志在“系统管理 → 操作日志”，只读；记录登录、创建、发布、删除、审核变化、咨询转线索与线索阶段。日志不含密码、密钥和完整客户正文，IP 只存 HMAC 摘要。
- 备份使用与数据库同主版本的客户端：

```powershell
$env:PG_BIN = 'C:\Program Files\PostgreSQL\18\bin'
$env:BACKUP_DIR = 'D:\backups\zhz'
node scripts/db-backup.mjs
node scripts/db-backup.mjs --restore --file=D:\backups\zhz\zhz-....dump --yes
```

恢复会 `--clean --if-exists`，必须在隔离库或确认停机后执行。上线前至少做一次全库恢复演练并记录耗时与校验行数；仅验证脚本机制不等于生产可恢复。

## 验证与发布检查

```powershell
npm run check
npm test
npm run verify:content
npm audit --omit=dev
npm run verify:backend
PLAYWRIGHT_BASE_URL=http://localhost:3399 PLAYWRIGHT_INQUIRY_MODE=database npm run test:e2e
```

`verify:backend` 新建一次性本地数据库和本地模拟 webhook，完成 production migrate → seed → CMS 权限 → 构建 → HTTP 业务检查。使用独立随机凭证，结束后关闭并清理测试服务，日志保留在忽略目录 `.local/backend-verification/`。不使用既有 `.env.local` 数据库。Windows 临时路径必须为 ASCII，可设置 BACKEND_VERIFY_TEMP_ROOT。

校园食安专题发布后额外核对：

- `/solutions/school-food-safety` 与英文页均能打开，岗位/设备/模块在 390 和 320 宽度无横向溢出。
- 页面中的平台截图、设备图是现有授权素材；演示数据需保留“演示数据/按校配置”限定语。
- 产品中心左侧“校园食堂配套设备”入口指向专题，不能误指向不存在的 CMS 页面。

发布后核验：

- 正式域名、robots、sitemap、中英首页 hreflang 正确；正式站不带 noindex。
- 中英页面分别输出正确 html lang；英文搜索、比较、下载有效；语言切换保留筛选/咨询内容。
- 手机产品咨询直接到表单，能够提交并取得编号；后台可见，通知送达预定接收方。
- CMS 修改电话后所有入口一致；下架后目录/搜索/下载均不再展示该内容。
- 产品打印能包含原先折叠的正文、参数与来源。输出是 A4 自动分页的公开资料，不宣称未经公司确认的正式规格书。
- 主机/数据库/存储服务商、地区和正式服务承诺需由运营方确认后更新隐私声明及资料。

## 历史质量升级补充（2026-12-06）

- 新增迁移 `20261206_220000_review_version.ts`：五类内容主表/版本表增加审核指纹与最近修改人。迁移与 `review_workflow`、第三批迁移同批注册；回滚按批次执行，正式回滚优先恢复上线前备份。
- 定时发布列表现包含资料下载（`resources`）；当时与手动发布共用审核、依据、产品封面校验。当前已简化为“草稿 + 到点 + 产品封面”，`SCHEDULED_PUBLISH_ENABLED=true` 才执行。
- 断网重试：后台同源 PATCH 失败后自动重试一次；若界面仍显示「有未保存修改」，先恢复网络再保存，必要时刷新后重试。
- 健康检查脚本在 Node 26 使用 `process.exitCode`，不要改回 `process.exit`。
- 备份必须使用与数据库同主版本的 `pg_dump/pg_restore`，并将 `media/` 或对象存储纳入同一备份策略。隔离演练步骤：
  1. `PG_BIN=<PostgreSQL 18 bin> node --env-file=.env.local scripts/db-backup.mjs --out=<备份目录>`
  2. 在空库执行 `node scripts/db-backup.mjs --restore --file=<dump> --yes`
  3. 核对产品、版本、文章、用户、咨询、媒体行；媒体文件单独复制并验证 URL。
  4. 迁移预演：空库 `payload migrate` → `payload migrate:down --force`（整批回滚）→ 再 `payload migrate`。
- e2e 使用真实数据库时设置 `PLAYWRIGHT_INQUIRY_MODE=database`，并让 `PLAYWRIGHT_BASE_URL` 与 `NEXT_PUBLIC_SITE_URL` 同源（本地用 `http://localhost:3399`），避免 Cookie 写入被 CSRF 白名单拒绝。
- 当前隔离验证：PG18.4 备份/恢复、媒体文件、迁移回滚均通过；正式环境仍需用生产快照重做并记录耗时。


## 依赖与运行时（2026-12-08 安全升级，当前）

- 生产依赖已升级到 Next 16.5.1、Payload 3.94.2；CI 的 `npm audit --omit=dev` 为 0。
- Node 版本要求：`^22.23.5 || ^24.22.3 || >=26.13.1`；CI 使用 Node 22。
- 本地通过 `127.0.0.1` 访问 dev 时，`next.config.ts` 已配置 `allowedDevOrigins: ['127.0.0.1','localhost']`；生产无需该配置。
- 新增迁移 `20261208_084857_security_schema` 只补 `users.reset_password_requested_at`，上线前先在生产副本预演。


## 校园食安专题与后台 V2（2026-12-11）

专题的内容来源、入口与对外边界见 [校园食安专题](school-food-safety.md)。

- 专题页由代码维护，不是普通 CMS 集合页面；文案、模块、设备与中英文调整需发布新构建。
- 首页 hero 使用现有 `public/images/school-kitchen.webp`，学校产品卡链接到专题；不要在没有新的授权素材时随意替换。
- 后台 V2 的自定义视图位于 `src/cms/`，导航、工作台、产品列表、审核、咨询页的部署与普通页面一致；后台样式在 `src/app/(payload)/admin-shell.css`。
- 产品编辑页的 English 标签是只读预览，英文标题/摘要仍由 `src/data/content-en/` 维护；不要把“后台切换 English”误认为可编辑英文正文。
- 校园专题和后台视图本身不改变数据库 schema；首页轮播 CMS 的迁移见下一节。


## 首页轮播 CMS 与发布角色（2026-12-11）

- 新迁移 `20261211_132009_home_highlights` 新增 `home_highlights` 与 `_home_highlights_v`；已有库升级前先备份并预演。首页轮播为空时使用内置两页示例；一旦有配置，只展示已发布条目；全部撤下时显示“轮播内容正在更新”，不回退旧示例。
- 首页轮播发布必须选封面；编辑只能保存草稿/提交审核，管理员或审核员才能发布或撤下公开内容。`?draft=true` 保存草稿不影响公开版。
- 学校专题新增三问、设备型号回链、学校主题咨询和四个无 PII 统计事件（`school_topic_enter`、`school_equipment_view`、`school_inquiry_start`、`school_inquiry_success`）；未配置统计时 no-op。
- 发布冒烟：先以正式域名环境变量启动 `next start`，再运行
  `SMOKE_BASE_URL=https://zhz.flydao.top SMOKE_EXPECT_INDEXABLE=true npm run verify:release`。
  正式域名为 `zhz.flydao.top`，构建和运行期均使用 `NEXT_PUBLIC_SITE_URL=https://zhz.flydao.top`。旧站单独运行，发布检查不切换其域名、数据库或流量。
  本地预览用 `SMOKE_EXPECT_INDEXABLE=false`。当前脚本覆盖首页→专题→指南→设备→咨询、canonical/hreflang、robots/sitemap、图片和 390/1440 溢出。
- 学校专题注入 Service + FAQPage JSON-LD，FAQ 内容与页面三问一致；不得把演示/规划数据写成已实现指标。
