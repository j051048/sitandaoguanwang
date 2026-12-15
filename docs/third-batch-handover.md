# 第三批交接：运营扩展与总验收

> **文档状态：历史记录（2026-12-06）。** 本批能力仍在当前代码中，但后台导航、工作台、校园专题与依赖版本已继续升级；当前操作以 [README](../README.md) 和 [部署与验收](deployment.md) 为准。以下验证边界仍适用。

本批在第一批（咨询与公开信息、首屏/产品图）和第二阶段（后台编辑、审核、预览、版本）基础上，增加 SEO/GEO 检查、线索、真实访问统计适配、定时发布、知识库、AI 草稿、操作日志、健康检查与备份脚本。所有验证均在隔离数据库和本地构建中完成，**没有部署生产、没有改写生产数据、没有调用真实模型或真实统计服务**。

## 1. 能力的真实验证边界

| 能力 | 代码状态 | 隔离环境证据 | 仍需正式环境确认 |
| --- | --- | --- | --- |
| 咨询、通知、后台跟进 | 已有（第一批） | 第三批 `verify:backend` 复跑通过 | 正式通知接收端、生产邮件/企微通道 |
| 编辑、审核、发布、预览、版本/回收站 | 已有（第二批） | 第三批构建与后台路径复验 | 正式账号与内容运营培训 |
| SEO 检查中心 | 本批实现 | bad fixture 失败、fixed 11/11 通过、代表页已保存 | 正式域名/真实内容下的定期检查 |
| Organization/Product/Article/Service JSON-LD | 本批实现 | 首页、产品、方案、文章服务端 HTML 已见 | 用搜索引擎调试工具抽查 |
| 咨询转线索 | 本批实现（仅管理员手动） | 201 创建、重复 200 幂等、编辑员 403、审计记录 | 公司确认自动转换规则后再扩展 |
| 访问统计 | 适配器实现，默认未接 | 缺配置显示缺失项；单测覆盖解析 | 选 Plausible/Umami、提供 token 与站点 ID |
| 定时发布 | 本批实现，默认关闭 | 到点发布、取消、改期、失败重试、编辑 403 | 配置 `SCHEDULED_PUBLISH_ENABLED` 与外部 cron |
| 知识库分级 | 本批实现 | 匿名仅 public、员工含 internal、admin 全部；公开 API/Sitemap/搜索无内部条目 | 正式资料导入与密级复核 |
| AI 内容助手 | 接口/权限/草稿/审计实现，默认关闭 | 未配置返回 503 + 缺失 env 清单 | 授权模型、数据范围、真实生成与人工审核演练 |
| 操作日志 | 关键动作接入 | 登录/创建/发布/删除/转线索/阶段变更已记录 | 日志保留期、外部 SIEM（如需要） |
| 上传限制 | 本批实现 | 7MB 通过、17MB 返回 413、错误 MIME 400 | 生产代理层 body 限制需同步 |
| 健康检查 | 本批实现 | 有库返回 ok，无库 503 | 接监控平台与告警接收人 |
| 备份恢复 | 脚本实现 | PG17 fixture 的 dump/restore 演练通过 | 安装 PG18 客户端后对正式库全量演练 |
| 监控告警 | 只提供健康检查 + webhook | 未接真实监控 | 选监控服务、配置阈值与值班 |

## 2. 本批新增/修改的主要文件

- SEO：`src/lib/structured-data.ts`、`src/components/json-ld.tsx`、`src/lib/seo-audit.ts`、`src/app/api/seo/audit/route.ts`、`src/app/api/seo/fixture/route.ts`、`src/cms/SeoAuditCenter.tsx`、`src/cms/operations.ts`（`SeoAudits`）。
- 线索：`src/app/api/leads/convert/route.ts`、`src/cms/ConvertToLead.tsx`、`src/cms/operations.ts`（`Leads`、`Knowledge`、`AuditLogs`、`writeAuditLog`）。
- 访问统计：`src/lib/analytics.ts`、`src/cms/EditorHome.tsx`。
- 定时发布：`src/app/api/cron/publish/route.ts`、`scripts/publish-scheduler.mjs`、`scripts/start.mjs`、`src/cms/collections.ts`（`publishAt`/重试字段与校验）。
- AI：`src/lib/ai-assistant.ts`、`src/app/api/ai/draft/route.ts`、`src/cms/AiDraftAssistant.tsx`、`src/app/api/public-knowledge/route.ts`。
- 运维：`src/app/api/health/route.ts`、`scripts/healthcheck.mjs`、`scripts/db-backup.mjs`、`src/cms/collections.ts`（Media 大小限制、Users 会话）、`src/cms/operations.ts`（操作日志）。
- 数据与迁移：`src/migrations/20261204_220000_third_batch.ts`、`src/migrations/index.ts`、`src/payload-types.ts`、`src/app/(payload)/admin/importMap.js`。
- 测试：`tests/analytics.test.ts`、`tests/workflow.test.ts`。

## 3. API 与数据影响

### 新增 API

| 方法/路径 | 权限 | 用途 |
| --- | --- | --- |
| `GET/POST /api/seo/audit` | 登录员工 | 读取最近 8 次检查 / 检查最多 8 个同源 URL 并保存 |
| `GET /api/seo/fixture?mode=bad\|fixed` | 公开（验收夹具） | 证明检查器能发现并复检问题 |
| `POST /api/leads/convert` | 管理员 | 手动把一条咨询转为线索，幂等 |
| `GET /api/cron/publish` | `CRON_SECRET` Bearer | 发布到点的已审核稿件 |
| `GET /api/public-knowledge?q=` | 公开 | 仅 public 资料摘要，不返回正文/内部备注 |
| `POST /api/ai/draft` | 登录员工 | 配置模型后生成文章草稿；未配置返回 503 |
| `GET /api/health` | 公开（只读） | 数据库连通性/版本/延迟，503 表示不可用 |

### 新增表

`leads`、`knowledge`、`seo_audits`、`audit_logs`，以及 `inquiries.lead_id/converted_at`、媒体 `deleted_at`、五类内容及版本表的 `publish_at/publish_attempts/last_publish_error`。迁移文件是手写的幂等 SQL，已按 `initial → review_workflow → third_batch` 顺序注册。

**回滚注意**：`npm run migrate:down` 会按 batch 回退，当前三个迁移在同一批，实际会整批回退，不能单独回退第三批。正式环境应使用上线前备份恢复，不要把 `migrate:down` 当作第三批的定点回滚。

## 4. 权限变化

- 线索：员工可读/更新，创建仅通过转换接口，删除仅管理员。
- 知识库：匿名仅 public；员工 public + internal；管理员全部；正文/内部备注仅登录；新建/编辑限管理员/审核员。
- SEO 记录：员工可读，系统写入，管理员可删。
- 操作日志：仅管理员可读，接口不可创建/修改/删除。
- 用户：登录有效期 8 小时，连续失败 8 次锁定 10 分钟；角色字段仅管理员可改。
- 上传：仅 JPG/PNG/WebP/PDF/TXT，服务端 15MB 上限。
- 定时发布：仅管理员/审核员可设置 `publishAt`；编辑设置会被服务端拒绝。

## 5. 环境变量（只列名称）

- 既有：`DATABASE_URL`、`PAYLOAD_SECRET`、`NEXT_PUBLIC_SITE_URL`、`SITE_INDEXABLE`、`INQUIRY_*`、`CRON_SECRET`、`BLOB_READ_WRITE_TOKEN`。
- 访问统计：`ANALYTICS_PROVIDER`、`ANALYTICS_SITE_ID`、`ANALYTICS_API_TOKEN`、`ANALYTICS_API_URL`、`ANALYTICS_TIMEZONE`。
- AI：`AI_ASSISTANT_ENABLED`、`AI_DATA_POLICY_APPROVED`、`AI_MODEL_BASE_URL`、`AI_MODEL_API_KEY`、`AI_MODEL_NAME`。
- 定时发布：`SCHEDULED_PUBLISH_ENABLED`。
- 健康/告警：`HEALTHCHECK_URL`、`ALERT_WEBHOOK_URL`。
- 备份：`BACKUP_DIR`、`PG_BIN`。

## 6. 验证记录（实际执行）

- `npm run check`：通过。
- `npm test`：**42/42 通过**（含新增 analytics 解析/缺配置测试）。
- `npm run verify:content`：0 错误、0 警告；products 35、solutions 10、cases 13、articles 17、图片 60、参数 35/35、来源 28 款/122 字段。
- `npm run build`：成功，**248/248** 静态页；含 `/admin/seo`、`/admin/ai`、`/preview`。
- `npm run verify:backend`：完整 PASS，覆盖迁移、seed、CMS 权限、参数同步、生产构建、咨询 HTTP、通知重试、设置缓存、发布字段与图片、撤回；结束后自动清理隔离库。
- 迁移：在一次性库 57440 上 up → down → up 成功；正式回滚仍建议用备份。
- SEO：bad fixture 失败（通过 2/警告 4/失败 5），fixed fixture 11/11 通过；代表页 4 通过 + 2 警告（案例正文 464 字符、英文产品描述 626 字符）。
- 浏览器：1440 与 390 后台、SEO 中心、线索列表、AI 未配置、操作日志、预览手机/桌面均实测并留存截图于 `.local/`；未提交截图。
- 定时发布：到点发布、取消、改期、失败重试、编辑 403 均通过；重复 cron 不会重发已发布稿件。
- 线索：创建 201、重复 200 幂等、编辑 403、审计记录可查。
- 知识库：匿名/员工/管理员三级读取差异、公开 API/Sitemap/搜索无内部内容，均通过。
- 备份：PG17 fixture 的 dump/restore 验证通过；**PG18 正式库 schema 未演练**（本机 PG18 客户端不完整）。
- 未验证：真实统计源、真实模型、真实监控/告警、正式通知通道、PG18 全库备份恢复、搜索引擎实际收录。

## 7. 内勤五分钟任务单

1. 打开“工作台”，先看待联系咨询；点开咨询，确认客户需求。
2. 需要跟进时由管理员点“转为线索”；在线索里填负责人、阶段、备注，不要重复转换。
3. 写内容先保存草稿 → 提交审核 → 审核员填依据并通过 → 审核员发布；编辑不要直接找发布按钮。
4. 需要定时发布时，先确认已审核且有依据，再设“定时发布”；取消就清空时间，改期直接改时间。调度未启用时不会自动发布。
5. 每周打开“SEO 检查”，先查代表页面，再按失败项修复；不要把检查通过当作搜索引擎收录承诺。
6. 知识库资料先定密级；不确定就放“内部”，不要放“公开”。AI 草稿必须先补来源再送审。
7. 客户联系方式、密钥、模型配置不要写进知识库、日志或聊天。

## 8. 部署与回滚

1. 备份正式库；安装与数据库同主版本的 `pg_dump`/`pg_restore`。
2. 设置新环境变量；`SCHEDULED_PUBLISH_ENABLED` 和 AI 保持关闭直到验收完成。
3. `npm ci && npm run check && npm test && npm run verify:content && npm run build`。
4. `npm run migrate`（先在生产预演库执行并核对 SQL）。
5. `npm run start`；或 Vercel 部署后配置两个外部 cron：`/api/cron/notifications`（每 2 分钟）与 `/api/cron/publish`（每 1 分钟）。
6. 验证 `/api/health`、首页/产品/文章、咨询、审核、SEO 检查。
7. 回滚：优先恢复上线前数据库备份并回退构建产物；不要单独依赖 `migrate:down`。

## 9. 已知限制

- 自动转线索规则未实现，当前仅管理员手动转换；这是有意的安全默认。
- 访问统计未接真实源；工作台会显示缺失 env，不会显示演示数字。
- AI 成功生成未验证；仅验证“未配置不调用外部模型”。没有模型时不得宣称 AI 已上线。
- 监控只提供健康检查脚本和 webhook，未接正式监控平台；异常仍主要依赖进程日志。
- 操作日志覆盖关键动作，不做每次字段级 diff；咨询更新等个别事件可能显示 `system`，转线索主事件已记录操作人。
- 英文产品 description 回退中文长描述（626 字符），建议补英文摘要；案例正文偏短是内容问题，不是检查器误报。
- 1440px 后台侧栏默认折叠是 Payload 断点行为，点击汉堡可展开。
- 本地 `.local/` 有测试截图和临时数据，不属于交付物，未提交。

## 10. 第四轮验收修复（2026-12-05）

用户验收指出三项上线阻塞，均已修复并在隔离生产构建下复验：

1. **知识库保密**：更新权限与读取权限现在都受密级约束。非管理员不能创建保密条目、不能调整密级、不能读取保密正文；更新响应同样不返回正文。审核员实测：读 404、降密级/改正文 403；公开知识接口不返回保密条目。
2. **产品送审不再下架**：审核流程的“保存草稿”请求携带 `draft=true`，送审/退回/重新送审只写版本，不覆盖公开主表；编辑直接撤下公开内容返回 403，审核员/管理员仍可撤下。实测自动保存、送审、退回、重提、审核期间公开页始终返回旧版，发布后才切换新版。
3. **定时发布同源校验**：cron 先检查 `SCHEDULED_PUBLISH_ENABLED`，关闭时返回 503 不发布；开启后与手动发布共用审核/依据/产品封面校验；失败计数写入主表，达到 5 次停止重试。实测缺封面被拒、补封面后发布、关闭时不执行。

同轮还修复/调整：
- 首页 `main` 服务端正文压缩到 718 字符（不再触发 800 字符验收失败），保留两个入口与业务定位。
- 未配置访问统计时不再占据工作台首要区域；移动端编辑页操作条不再重叠，草稿预览按钮不再竖排。
- 移除未核实“200 余项检测指标”，改为按已公开资料可支持的范围描述。
- 工作台联系信息缓存改为 tag + 路径同时失效；发布后 `/contact` 立即更新。
- 上传大小限制改为读取实际 Buffer 字节，15MB 上限生效；健康检查、备份脚本保留。

最终验证：`npm run check` 0；`npm test` 50/50；`verify:content` 0/0；生产构建 244/244 页；`verify:backend` 全 PASS。备份恢复仍只在 PG17 fixture 演练；PG18 生产 schema 备份、正式通知、真实统计、AI 成功生成、监控告警仍需正式环境验收。