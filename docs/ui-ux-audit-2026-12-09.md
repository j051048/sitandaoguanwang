# 中合众官网与编辑后台 UI/UX 综合审计实施报告

> **文档状态：历史审计（2026-12-09，基线 `a0f15fd`）。** 当前 `main` 已在其后加入后台 V2、校园食安专题和依赖安全升级；本文件保留当时的 32 项审计记录，当前实现以代码与 [README](../README.md) 为准。

- 日期：2026-12-09
- 基线提交：`a0f15fd fix: 修复 CI 生产依赖审计并升级 Next/Payload`
- 技术栈：Next.js 16.5.1 · Payload CMS 3.94.2 · Tailwind CSS 4.3.3 · PostgreSQL（embedded，仅本地验收）
- 审计依据：`.local/uipro-audit/zhz-ui-ux-audit-deepseek-prompt.md`
- 说明：审计文档实际列出 **32 个编号项（01–32）**，用户任务口径为 40 项；本报告按 32 个编号逐项交付，未发现文档遗漏的另外 8 个独立项。

## 1. 执行范围与环境

- 全部改动在本地隔离环境完成，未连接、未写入正式站数据库，未修改生产配置。
- 本地环境：`http://127.0.0.1:3399`，PostgreSQL `127.0.0.1:55439`，管理员 `admin@zhz.local`（密码仅存在于本地 `.local/settings.json`）。
- 基线时六栏列表均可打开、无白屏；历史白屏不在当前正常数据下复现。01 项通过“模拟真实缺列”验证了服务端降级链路，而不是只靠正常浏览截图。
- 未执行正式站部署、提交、推送；这些动作需由用户另行确认。

## 2. 五批执行记录

### 第 0 批：基线与阻塞排查

- 读取 `AGENTS.md`、`package.json`、`docs/admin-editing.md`、E2E 与前后台入口，记录 HEAD 与已有改动。
- UI/UX Pro Max 规则已落盘到 `.local/uipro-audit/`（official/cms/catalog/stack/focus/loading/error/text），并在实现中引用。
- 建立基线截图与数据：后台六栏、工作台、新闻/产品新增与编辑、公共站核心页，桌面 1440 与手机 390。
- 排查历史白屏：确认 admin 列表真实读取的是 `_articles_v` 版本表，而非 `articles._status`；缺 `version_*` 字段时 Payload `ListView` 会捕获异常并返回 HTTP 200 空内容（白屏）。此结论有源码与运行时双重证据。

### 第 1 批：设计基础 + 三样板

- 04 设计基础：在 `src/app/(site)/globals.css` 增补间距、圆角、阴影、焦点环 tokens，并补 `prefers-reduced-motion`。
- 10 FD-F-Pro 手机首屏：压缩移动端产品图框与纵向间距，主 CTA 完整进入 390/360 首屏。
- 20 工作台顺序：草稿/留言待办移到统计卡之前。
- 22 手机返回：恢复顶栏 44×44 返回按钮，并增加内容区文字版“返回工作台”。
- 24 编辑表单：新增“快速定位”锚点条；配合 26 的字段错误定位。
- 26 保存状态：拆分“保存状态”和“发布前还需处理的字段”，可逐项跳转聚焦。
- 证据：`batch1-workbench-mobile.png`、`batch1-article-edit-390.png`、`batch1-save-issues.png`。

### 第 2 批：官网模板

- 05 首屏：业务定位、正文行长、CTA 与主图在 390 首屏内完整可见。
- 06 可信内容：关于区增加资质来源说明，链接到资质页。
- 07 导航与页脚：移动菜单补“资质与合作 / 技术研发 / 隐私声明”，英文页脚补公网安备。
- 08 目录筛选：新增筛选 chips（分类/搜索词/行业/排序），每个 chip 只撤销自身，并有“清空筛选”；空态给出下一步。
- 09 卡片图片：图片失败时显示统一占位，9 张卡布局稳定。
- 11 参数/下载/打印：参数表 22 行、打印自动展开完整说明、摘要 TXT 可下载。
- 12 对比：最多 3 款、禁用项说明、手机表格局部横滚；“只看差异”对相似产品由 11 行降为 7 行。
- 13 方案：列表与详情信息层次、CTA、关联产品完整。
- 14 案例/新闻：列表增加结果数，案例详情增加来源与范围说明。
- 15 关于/资质：移除 Emoji，清理内联样式，统一为语义类。
- 16 支持/资料：增加“全部资料 / 产品摘要 / 公开文件”筛选；公开文件未上传时不显示死链。
- 17 搜索：空结果给出可点热词建议。
- 18 双语：语言切换保留路径与查询参数；英文页无中文泄漏。
- 19 联系：手机端表单优先展示，表单附近补电话/邮箱快捷联系方式。
- 证据：`batch2-home-390.png`、`batch2-catalog-390.png`、`b09-placeholder.png`、`b11-print.png`、`b12-only-diff.png`、`b13-solutions.png`、`b14-cases.png`、`b15-qualifications.png`、`b16-support-files.png`、`b17-search-empty.png`、`b18-en-products.png`、`b19-contact-quick.png`。

### 第 3 批：编辑后台

- 21 工作台口径：草稿/今日发布/在线总数按栏目拆分数字与精确链接；统计卡主链接与各栏 breakdown 均可点。生产 390 实测：草稿 4（产品 2/新闻 2）、今日 0、在线 75（方案 10/产品 35/案例 13/新闻 17），链接均带对应 `_status` 过滤。`prod-workbench-390.png`。
- 23 列表：统一标题空态为“未命名草稿 #ID”；产品列表新增 44×44 封面缩略图列。
- 25 封面：保留实时封面预览、素材库选择、缺图提示与“看大图”。
- 27 预览/版本：草稿预览可用，版本历史只读；不再承诺“一键恢复”，文案改为“需要回滚请联系网站维护”。
- 28 留言跟进：状态、跟进人、内部备注、转跟进单可用；客户原始字段只读。
- 29 SEO 体检：异常/修复两类 fixture 均可运行，badge、统计、建议齐全。
- 30 AI 写稿：缺模型配置时给出明确缺失项与手写降级路径；本环境未配置 AI，无法完成真实生成验收。
- 证据：`b23-products-list-v2.png`、`b25-product-cover.png`、`b27-draft-preview.png`、`b28-inquiry-updated.png`、`b29-seo-fixture-bad.png`、`b29-seo-fixture-fixed.png`、`b30-ai.png`。

### 第 4 批：回归与交接

- 31 无障碍/移动端：对比度低至 3.72 的辅助文字统一提升；图标按钮、分页、下载、语言切换等触控目标补到 44px；代表页复验 `contrastBad=0`、`overflow=0`、`smallButtons=[]`。
- 32 状态与图像：图片失败占位、首屏图 priority/preload、其余 lazy；生产构建实测 home CLS 0.0033 / product CLS 0、LCP 140/84ms；/products CLS 0.128，来源是既有页脚 hydration 时被移除（LayoutShift source 仅 footer，341–378ms），本次未改动该行为，仍未达 0.1。
- 证据：`b31-_products-390.png`、`b31-_contact-390.png`、`.local/audit/b31.json`。

## 3. 32 项逐项状态

| 编号 | 状态 | 结论与证据 |
|---|---|---|
| 01 | 已完成 | 缺 `_articles_v.version_title` 时不再白屏，显示“内容没有丢失，可以稍后重试”面板；公开页/API 不受影响。`resilience-panel-desktop.png`、`resilience-panel-mobile.png`、`resilience-list-recovered.png` |
| 02 | 已完成 | 草稿 404→发布 200→改草稿不影响线上→下架 404→重发新内容 200；模拟失败有错误提示且内容不变，重试成功；reviewer 看不到账号/公司设置。`unpublish-failure.png`、`unpublish-success.png`、`role-admin.png`、`role-reviewer.png` |
| 03 | 已完成 | 产品/方案带入、空表单 4 条 inline 错误并聚焦首错、输入保留、回执编号、同 requestId 幂等、409 变更提示、503 降级联系方式。`inquiry-errors.png`、`inquiry-success.png`、`inquiry-unavailable.png` |
| 04 | 已完成（基础层） | 间距/圆角/阴影/焦点/降动效 tokens 统一；未做整站组件库重写。 |
| 05 | 已验证，无需改 | 390 首屏 h1、3 行正文、两 CTA、主图完整可见。`batch2-home-390.png` |
| 06 | 已完成 | 关于区补资质来源说明并链接资质页；可信内容不编造。`b15-about.png` |
| 07 | 已完成 | 移动菜单二级项、英文页脚备案号、透明 logo；菜单 Esc 关闭且焦点回到触发按钮。`batch2-mobile-menu.png` |
| 08 | 已完成 | 4 个筛选 chips 各撤销自身、清空筛选、空态下一步、无整页横向溢出。`batch2-catalog-390.png` |
| 09 | 已完成 | 9 张卡图片失败时显示 167×133 占位，文案统一，卡片不塌。`b09-placeholder.png` |
| 10 | 已完成 | 390/360 首屏 CTA 完整可见，设备图不裁切。`product10-390.png` |
| 11 | 已验证，无需改 | 参数表 22 行、打印展开说明、摘要下载 1932B/英文 2257B、无空白/错位。`b11-product.png`、`b11-print.png` |
| 12 | 已验证，无需改 | 3 款上限、32 项禁用、局部横滚、只看差异 11→7 行。`b12-compare.png`、`b12-only-diff.png` |
| 13 | 已验证，无需改 | 方案列表 10 卡、详情 CTA/痛点/关联产品齐全。`b13-solutions.png`、`b13-solution-detail.png` |
| 14 | 已完成 | 案例“共 12 个案例”、洞察“共 17 篇洞察”，案例详情有来源与范围说明。`b14-cases.png`、`b14-case-detail.png` |
| 15 | 已完成 | 关于/资质/支持 Emoji 清零，内联样式降至仅框架生成；视觉层级保留。`b15-qualifications.png` |
| 16 | 已完成 | 资料筛选 35/0、空态、公开文件死链消除。`b16-support-files.png` |
| 17 | 已完成 | 空结果出现 4 个热词建议 + 原有清空入口。`b17-search-empty.png` |
| 18 | 已验证，无需改 | 英中路径/查询保留，英文页无中文泄漏。`b18-en-products.png` |
| 19 | 已完成 | 手机表单优先；快捷电话/邮箱在表单附近可见；隐私链接与同意框正常。`b19-contact-plain.png`、`b19-contact-quick.png` |
| 20 | 已完成 | 草稿/留言面板在统计卡之前；390 实测 gridY=383、statsY=906。`after-workbench-390.png` |
| 21 | 已完成 | 草稿/今日发布/在线总数按栏目拆分并各自链接到对应筛选列表；生产 75=方案10+产品35+案例13+新闻17。`after-workbench-390.png` |
| 22 | 已完成 | 顶栏返回按钮 44×44，内容区文字返回；390 溢出由 18/80 降为 0。`after-article-edit-390.png` |
| 23 | 已完成 | 六栏列语义统一；空标题显示“未命名草稿 #ID”；产品封面缩略图 8 张、空 2 张；手机端按语义收起分类/日期/型号/更新时间，固定“标题 + 封面 + 状态”，390 无横向滚动。`b23-products-list-v2.png`、`after/after-articles-390.png`、`after/after-products-390.png` |
| 24 | 部分完成 | 有快速定位、错误可展开并聚焦首错；未做完整 DOM 分区标题。`batch1-article-edit-390.png`、`batch1-save-issues.png` |
| 25 | 已完成 | 封面预览、素材库选择、缺图提示、看大图均可用。`b25-product-cover.png` |
| 26 | 已完成 | 保存状态与发布校验分离；“2 处需要处理”可展开并跳到字段。`batch1-save-issues.png` |
| 27 | 部分完成 | 草稿预览 200 且桌面/手机可切换；版本历史只读，一键回滚未实现并已明确告知。`b27-draft-preview.png`、`b27-versions.png` |
| 28 | 已完成 | 状态/跟进人/备注保存成功；客户原始字段只读；转跟进单入口可用。`b28-inquiry-updated.png` |
| 29 | 已完成 | 异常 fixture 显示“需关注 5 项”与建议；修复 fixture 显示“正常 11/0/0”。`b29-seo-fixture-bad.png`、`b29-seo-fixture-fixed.png` |
| 30 | 受阻（生产配置） | 缺 `AI_MODEL_*` 等 5 项配置，页面给出明确缺失项与手写降级；未做真实生成验收。`b30-ai.png` |
| 31 | 已完成 | 对比度、44px 触控、键盘焦点、降动效、无整页溢出均复验通过。`b31-_products-390.png`、`b31-_contact-390.png` |
| 32 | 部分完成 | 图片占位/priority/lazy 已验证；生产 home CLS 0.0033、product 0；`/products` CLS 0.128（既有页脚 hydration 移除，非本次引入），未达 0.1。 |

## 4. 测试与构建记录

| 命令 | 结果 |
|---|---|
| `npm run check` | 通过（exit 0） |
| `npm test` | 49 tests / 49 pass / 0 fail（新增 `tests/admin-list-resilience.test.ts` 4 条） |
| `npm run verify:content` | products 35、solutions 10、cases 13、articles 17；图片 60；参数 35/35；0 错误 0 警告 |
| `git diff --check` | 通过（先将编辑工具产生的 CRLF 统一为 LF） |
| `npm run test:e2e`（默认 preview 模式） | 18 passed / 1 skipped / 3 failed；产品咨询测试因本环境数据库可用，却仍走“不可用”分支；语言切换一次客户端导航未跳转 |
| `PLAYWRIGHT_INQUIRY_MODE=database node node_modules/playwright/cli.js test`（dev） | **21 passed / 1 skipped / 0 failed**（1.6m）；上述 3 项均通过，语言切换复跑正常 |
| 同上（production，`next start` + `INQUIRY_TRUSTED_PROXY_HEADER=x-forwarded-for`） | **21 passed / 1 skipped / 0 failed**（31.3s）；产品咨询 2/2 通过。首轮曾因语言切换后立刻整页 goto 出现一次 `net::ERR_ABORTED`，在测试中等待 `networkidle` 后稳定 |
| `npm run build` | 通过（exit 0）：Next.js 16.5.1 production build，TypeScript 6.0s 通过，245 个页面/路由生成，输出 `ƒ /api/admin/unpublish` 等；有 1 条未展开的 webpack 通用 warning，另有 `cacheComponents` 未配 `partialPrefetching` 的 Next 配置提示（非阻塞） |
| `npm run verify:backend` | 全部 PASS：生产迁移建表、seed/认证/权限/发布下架、参数同步 dry-run 与重复执行安全、六栏列表可操作、咨询 HTTP 持久化/跨 IP 幂等/冲突重试/独立配额、webhook 成功失败重试与并发 cron/尝试上限、公司设置使公共联系/页脚/下载缓存失效并恢复原值、生产 HTTP 发布字段错误/图片路径/官网可见性与下架 |

> E2E 环境说明：`tests/e2e/compact-site.spec.ts:74` 默认按“无数据库的静态 preview”断言 `.inquiry-unavailable`；本地有数据库时应使用 `PLAYWRIGHT_INQUIRY_MODE=database`。生产模式还必须设置 `INQUIRY_TRUSTED_PROXY_HEADER`（本地验证用 `x-forwarded-for`），否则表单会按安全设计显示为不可用；设置后针对性 2/2、全量 21/1/0 均通过。

## 5. 前后对照（同一隔离库，HEAD `a0f15fd` vs 当前工作区）

| 项 | 改动前 | 改动后 | 说明 |
|---|---|---|---|
| 20/21 工作台 | `.local/audit/before/before-workbench-390.png` | `.local/audit/after/after-workbench-390.png` | 草稿/留言面板提到统计卡之前；统计卡加按栏目 breakdown 与精确链接。 |
| 22 手机编辑页 | `.local/audit/before/before-article-edit-390.png` | `.local/audit/after/after-article-edit-390.png` | 返回按钮从隐藏变为 44×44 图标 + 内容区文字返回；页面横向溢出 18→0。 |
| 23 产品列表 | `.local/audit/baseline/products-list-desktop.png` | `.local/audit/after/after-products-1440.png` | 标题空态、封面缩略图列、列语义统一。 |
| 25 封面编辑 | `.local/audit/baseline/products-edit-desktop.png` | `.local/audit/baseline/b25-product-cover.png` | 封面实时预览、素材库与缺图提示保留并强化。 |
| 05 首页 390 | `.local/audit/before/before-home-390.png` | `.local/audit/after/after-home-390.png` | 业务范围 h1、两 CTA、主图首屏完整。 |
| 08 产品目录 390 | `.local/audit/before/before-products-390.png` | `.local/audit/after/after-products-390.png` | 筛选 chips、清空筛选、结果计数与零结果下一步。 |
| 10 产品详情 390 | `.local/audit/before/before-product-390.png` | `.local/audit/after/after-product-390.png` | 图片框收紧、主 CTA 完整进入首屏。 |
| 15 资质页 390 | `.local/audit/before/before-qualifications-390.png` | `.local/audit/after/after-qualifications-390.png` | Emoji 与内联样式清理，语义类与来源说明。 |
| 16 支持页 390 | `.local/audit/before/before-support-390.png` | `.local/audit/after/after-support-390.png` | 资料类型筛选、结果计数、空态与死链处理。 |
| 19 联系页 390 | `.local/audit/before/before-contact-390.png` | `.local/audit/after/after-contact-390.png` | 表单前置、字段错误、快捷电话/邮箱与隐私同意。 |

> 截图登录态使用隔离库的测试账号；其中 4 条空标题草稿与 1 条“验收客户”留言是验收测试数据，未写入正式站。公开页前后截图分别来自 HEAD 源码在 3400 端口的临时实例与当前生产构建 3399。

## 6. 关键改动文件

- 后台可靠性：`src/cms/list-resilience.ts`、`src/cms/SafeListView.tsx`、`src/app/(payload)/admin/[[...segments]]/error.tsx`、`loading.tsx`
- 后台体验：`src/cms/EditorHome.tsx`、`SaveStatus.tsx`、`FormQuickNav.tsx`、`MobileBackLink.tsx`、`BackToWorkbench.tsx`、`EditingControls.tsx`、`CoverCell.tsx`、`TitleCell.tsx`
- 后台列表移动端：`src/app/(payload)/custom.css`（按列语义收起次要列，固定标题/封面/状态，390 无横向滚动）
- 下架与权限：`src/app/api/admin/unpublish/route.ts`、`src/cms/collections.ts`、`src/payload.config.ts`
- 官网模板：`src/app/(site)/page.tsx`、`src/app/(site)/globals.css`、`src/app/(site)/refinements.css`、`src/components/header.tsx`、`footer.tsx`、`inquiry-form.tsx`、`src/components/pages/{catalog-pages,company-pages,content-pages}.tsx`
- 校验：`src/lib/inquiry-validation.ts`、`src/app/api/inquiry/route.ts`、`tests/admin-list-resilience.test.ts`

## 7. 阻塞、限制与风险

1. **30 AI 写稿**：本环境无 AI 模型配置，无法完成生成、引用、隐私告知的真实验收；需在生产配置 `AI_ASSISTANT_ENABLED=true`、`AI_DATA_POLICY_APPROVED=true`、`AI_MODEL_BASE_URL`、`AI_MODEL_API_KEY`、`AI_MODEL_NAME` 后复验。
2. **27 版本回滚**：Payload 版本历史只读；当前明确“需要回滚请联系网站维护”，未实现一键回滚。若验收要求必须一键回滚，需要新增版本恢复端点与二次确认。
3. **24 表单分区**：已有快速定位与错误聚焦，但未注入完整分区标题；字段顺序与分组仍以现有 schema 为准。
4. **E2E/生产咨询配置**：默认 preview 模式与本地数据库模式断言不同；CI 必须显式设置 `PLAYWRIGHT_INQUIRY_MODE=database`（本地有数据库时）。生产构建还必须设置 `INQUIRY_TRUSTED_PROXY_HEADER`（由可信入口覆盖），否则 `inquiryConfigured()` 为 false，联系表单会安全降级为“在线咨询暂不可用”——正式上线前必须核对。`tests/e2e/frontend-fixes.spec.ts` 已加 `waitForLoadState('networkidle')`，消除语言切换后立即整页跳转的测试竞态。
5. **正式环境未触碰**：未部署、未提交、未推送；生产数据库迁移、AI 配置与 `INQUIRY_TRUSTED_PROXY_HEADER` 需在正式环境单独执行并复验。
6. **32 项目标值**：`/products` 生产 CLS 0.128，来自页脚 hydration 移除的既有行为；已尝试去掉 Suspense 与改为 server component，均未消除，未再盲改，建议后续以固定高度 footer slot 或移除替换源单独处理。
7. **真实用户试用**：未做两名内勤真机试用，32 项可用性判断基于脚本与人工截图。

## 8. 评分（条件性）

按官网美学 30%、后台体验 25%、编辑发布可靠性 25%、权限运营 20%：

| 维度 | 得分 | 说明 |
|---|---|---|
| 官网美学 | 27.0 / 30 | 视觉体系统一、首屏与移动端明显改善；未做全站组件重构 |
| 后台体验 | 22.0 / 25 | 白屏兜底、返回、保存状态、列表与封面提升明显；分区仍可继续打磨 |
| 编辑发布可靠性 | 23.0 / 25 | 草稿/发布/下架/失败重试链路已实证；版本回滚缺失 |
| 权限运营 | 17.5 / 20 | 角色可见性与只读字段对齐；AI 配置未完成、真人试用缺失 |
| **合计** | **89.5 / 100 ≈ 8.9** | 满足“本地可交付”，正式环境与 AI 配置完成后可复评至 9.1 |

状态计数：**23 项已完成、5 项验证后无需改、3 项部分完成（24/27/32）、1 项受阻（30）**。部分与受阻项均在上表与第 7 节写明原因和后续动作。

## 9. 截图索引

统一位于 `.local/audit/baseline/`（本地产物，未提交）：

- 前后对照：`.local/audit/before/`（HEAD `a0f15fd` 临时实例）与 `.local/audit/after/`（当前生产构建）；基线后台另见 `workbench-mobile.png`、`articles-edit-mobile.png`、`products-list-desktop.png`
- 01：`resilience-panel-desktop.png`、`resilience-panel-mobile.png`、`resilience-list-recovered.png`
- 02：`publish-ui-before.png`、`publish-ui-after.png`、`unpublish-failure.png`、`unpublish-success.png`、`role-admin.png`、`role-reviewer.png`
- 03：`inquiry-errors.png`、`inquiry-success.png`、`inquiry-unavailable.png`
- 第 1 批：`batch1-workbench-mobile.png`、`batch1-article-edit-390.png`、`batch1-save-issues.png`
- 第 2 批：`batch2-home-390.png`、`batch2-mobile-menu.png`、`batch2-catalog-390.png`、`product10-390.png`、`b09-placeholder.png`、`b11-product.png`、`b11-print.png`、`b12-compare.png`、`b12-only-diff.png`、`b13-solutions.png`、`b14-cases.png`、`b15-about.png`、`b15-qualifications.png`、`b16-support-files.png`、`b17-search-empty.png`、`b18-en-products.png`、`b19-contact-quick.png`
- 后台专项：`b23-products-list-v2.png`、`b25-product-cover.png`、`b27-draft-preview.png`、`b27-versions.png`、`b28-inquiry-updated.png`、`b29-seo-fixture-bad.png`、`b29-seo-fixture-fixed.png`、`b30-ai.png`
- 31/32：`b31-_products-390.png`、`b31-_contact-390.png`、`.local/audit/b31.json`

## 10. 建议的后续动作

1. 在正式环境执行迁移与构建，配置 AI 五项参数后复验 30。
2. 决定 27 是否必须“一键回滚”；若需要，新增受控版本恢复接口与审计日志。
3. 由两名内勤真机走一遍“发新闻 / 换产品封面 / 处理留言 / 下架内容”，记录卡点。
4. 将 `.local/audit/verify-*.mjs` 中可复用的后台冒烟用例迁入 `tests/e2e` 或独立 `tests/admin`，避免只留在本地产物。