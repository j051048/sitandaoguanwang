# 官网四批任务实施记录（本轮）

> 基线：`4dbb563`（切正式域名与抓取发布验收）。本轮改动均只在本机，未提交、未推送、未部署、未写正式库。
> 状态只用：已实测 / 部分完成 / 未通过 / 待外部验证 / 未执行。

## 环境与证据

- 本地开发：`next dev --webpack --port 3399`（127.0.0.1）。
- 类型检查：`npm run check` 通过。
- 单元测试：`node node_modules/tsx/dist/cli.mjs --test tests/*.test.ts` → **86 passed / 0 failed**（原 58 + 咨询入口 6 + 食堂时间轴 4 + 十问数据 2 + 单一来源数据 2 + 复制 4 + 发布检查 5 + 上传指导 5）。
- 内容校验：`npm run verify:content` → products 35、solutions 10、cases 13、articles 17、本地图片 60、参数 35/35，**0 错误 0 警告**。
- 定向 e2e：`node node_modules/@playwright/test/cli.js test tests/e2e/school-day.spec.ts` → 10 passed（桌面+手机，含十问）；`inquiry-modes.spec.ts` → 3 passed；`compact-site.spec.ts` 的产品详情用例已按新 URL 更新（`mode=quote`）。
- 探针：`node scripts/probe-monitor.mjs --base=http://127.0.0.1:3399` → 15 条全部 200，日志 `.local/probe-dev.jsonl`（首次运行曾遇 webpack 缓存错，重启 dev server 后恢复）。
- 截图：`tmp-contact-demo.png`（桌面预约演示）、`tmp-contact-plan-mobile.png`（手机场景方案）。

## 18 个单元

| 单元 | 状态 | 说明与证据 |
| --- | --- | --- |
| 准备 | 已实测 | 读任务书/AGENTS/package/docs/CI/迁移/表单与 CMS；基线 58 单测、内容校验 0 错误；审计 A–D 完成（只读）。 |
| A01 按入口简化表单 | 已实测 | 5 种入口（general/demo/quote/device/plan）前后端校验、条件必填、场景/设备字段、系统摘要、6 个入口链接带 mode；CMS 加 mode/summary/scenario/deviceNote，name/message 放宽；迁移 `20261212_161500_inquiry_modes` 可逆；payload 类型已重生成。单测 6 条 + 真实浏览器核对 demo/device/quote/general/plan；e2e 3 条通过。已补充隔离库迁移、桌面及手机端收件箱搜索、转跟进单与刷新验证。只填设备或场景时仍显示原始需求，单独标记自动生成的摘要。真实通知渠道待联调。 |
| A02 跟进与通知 | 部分完成 | 后台加负责人、下次跟进时间、处理结果、首次跟进时间（beforeChange 自动记录）、回访提醒发送时间；状态文案改「待跟进/跟进中/已完成」；审计摘要记录跟进安排；新咨询、重试与回访仅发送白名单字段，通知格式见 [部署说明](./deployment.md)。自托管每两分钟独立检查回访，排除无效和已完成的咨询，改期后按新安排提醒。已在隔离库验证转跟进单、并发去重、发送失败重试、取消和 25 条到期积压。已增加待回访视图、联系方式重复提示及回访安排入口。未接真实通知。 |
| A03 发布监控与恢复 | 部分完成 | 新增 `scripts/probe-monitor.mjs`（JSONL、保留首次失败、退出码、--watch/--interval/--duration），本地 15 条全绿；新增 `scripts/media-backup.mjs`（tar.gz + sha256 + 保留清理）；`npm run probe:monitor`、`npm run backup:media` 已入 package。未做：DB+媒体在临时库/临时媒体目录的恢复演练、加密与异地、正式站持续探测。 |
| A 批验收 | 部分完成 | 单元/类型/定向 e2e 通过；未完成上面两项演练。 |
| B01 首页与入口 | 部分完成 | 首页在应用案例与产品中心之间新增「一间食堂，六类设备，一份台账」：4 个时间点（收货/快检/留样/台账，复用 `src/data/school-day.ts`）+ 6 类设备（复用 `schoolEquipment` 单一来源）+ 方案入口；关于之后新增收尾咨询带（`contact-band`，`/contact?mode=general`）；中英同结构。未做：首屏主视觉/导航重排与交付流程块；未新增一级导航。 |
| B02 资料清点与产品建模 | 部分完成 | 13 份资料目录已清点（6 + 留样柜 7）；学校设备 6 项、留样三配置、设备目录五组、食堂台账六项均已迁到 `src/data/school-equipment.ts`、`src/data/school-directory.ts`、`src/data/school-operations.ts` 单一来源（首页/方案页/产品侧栏/选型区共用），新增 2 条数据源单测；仍未做：六组设备建模、留样/平台进入产品库、授权与可核参数。  两个素材导入脚本默认只读预览，写入须显式使用 `--apply`。 |
| B03 证据与视觉 | 待外部验证 | 案例页已渲染图集/来源/公开边界（`content-pages.tsx:107`）；`authorization` 是内部备注（access 仅登录可读），按设计不公开；无授权校园实景、真实产品图仅 3 张、留样原图 10–138KB 不足 2× 展示；对照度/性能未测。 |
| B 批验收 | 部分完成 | 98 组页面宽度已复测。两个导入脚本的只读预览分别覆盖 31 款产品与 39 张配图、15 张案例图。授权材料待核。 |
| C01 食堂一天时间轴 | 已实测 | 新增 `src/data/school-day.ts`（8 时间点，学校/监管/家长三视角，含留痕与指南锚点）与 `SchoolDayTimeline`（`src/components/pages/school-day-timeline.tsx`）：tablist roving tabindex、方向键/Home/End、`data-enhanced` 后才按角色收敛（无 JS 时 24 条角色说明全部可读）；桌面竖向时间轴、手机时间胶囊+卡片；接在 `#workflow` 之后；指南页补 `#testing/#retention/#menu/#patrol` 锚点；单测 4 条 + e2e 8 条（桌面/手机各 4，含无 JS 与首页块）。 |
| C02 十个问题 | 已实测 | 新增 `src/data/school-questions.ts`（10 问，答案+边界+去向，中英）与 `SchoolQuestions`（`src/components/pages/school-questions.tsx`，原生 `<details>` 手风琴，无 JS 可读，2 列/手机单列），插在试点之后、FAQ 之前；链接分别落到方案锚点、分类页、指南与带 mode 的咨询；单测 2 条（数量/双语/不承诺语气）+ e2e（10 个折叠、展开边界、链接）。 |
| C03 索引与 AI 周检 | 部分完成 | 核对：`src/app/sitemap.ts:9` 已含 `/solutions/school-food-safety`、`/support/school-kitchen`；`robots.ts` 的 publicPaths 含 `/${section}/` 前缀 allow，按最长匹配规则，“Baiduspider 无法到达校园页”的审计结论不成立；`scripts/content-validation.ts:57` fixedRoutes 补 `/support/school-kitchen`，内容校验仍 0 错误；新增 `docs/ai-visibility-weekly.md`（四问 × 豆包/Kimi/DeepSeek/ChatGPT 周检表与抓取侧核对，未测即写未测）。未做：线上抓取实测、`verify-release.mjs` 断言复跑。 线上 robots.txt（2026-12-12）实测：Cloudflare 托管段在前，对 Baiduspider/Bytespider 及 GPTBot/ClaudeBot/CCBot/Google-Extended 输出 Disallow: /，其后才是应用自身的 KimiBot 等分组与 Sitemap；Baiduspider/Bytespider 的实际可达性取决于两组规则合并结果，需用专业 robots 评估或用目标 IP 实测确认，属外部配置待办。 |
| C 批验收 | 部分完成 | 时间轴、预约入口和站内锚点已测，外部收录与 AI 引用仍待正式验证。 |
| D01 复制为新草稿 | 部分完成 | 先确认后复制。副本保留正文和配图，清空型号、资料依据、参考网址、版本和预约状态。沿用图片前需人工复核授权。 |
| D05 发布前检查 | 部分完成 | 保存草稿允许缺项。送审、确认、直接发布和定时发布核验依据、封面、关联、参考网址格式和案例授权。首页轮播检查站内路由与主要校园锚点。未探测任意外网地址。 |
| D02 图片上传指导 | 已实测 | 新增 `src/lib/media-guidance.ts`：15 MB 上限、12000 像素长边/6000 万像素/短边 320 的阻断校验、4:3 与清晰度提示、EXIF 方向摆正 + 去元数据重编码（JPEG/WebP/PNG，保留透明）；hook 放在 `beforeOperation`（`generateFileData` 之前）才真正生效。Media 上传说明改为具体尺寸建议；衍生图沿用 card 720×540。真实 REST 上传 900×500、EXIF orientation=6 的 JPEG：入库变 500×900 且重编码；单测 5 条。已知限制：生产客户端直传拿不到原图字节，服务端处理会跳过（文档已注明）。 |
| D07 易懂报错 | 部分完成 | 新增 `src/lib/admin-error-messages.ts`（断网/401/403/409/413/校验/5xx 分类，服务端 5xx 不回显原始信息），已接入“复制”按钮、提交审核、下架按钮（`EditingControls.tsx`）；`tsc` 与单测通过，尚未做真实后台错误场景操作核对。单测 4 条通过。 |
| D08 高级设置归位 | 部分完成 | 编辑不可从接口自行确认审核，审核员和管理员在审核队列处理当前版本。服务端校验内容指纹并记录状态变化。高级设置的逐项角色复验另行执行。 |
| D03 中英并排编辑 | 部分完成 | 产品、方案、新闻和案例的标题、简介及正文共用 CMS 草稿、版本和审核。留空保留已保存译文，未录入时沿用站点语言包。参数、独立 SEO 字段、静态校园内容仍需单独处理。 |
| D04 版本差异 | 部分完成 | 审核队列读取公开版本与待审稿，支持中英文内容、依据、图片引用和数组逐行差异。历史版本必须属于当前稿件。历史图片缩略图和复杂内容嵌套对比仍需补充。 |
| D06 历史版本与恢复 | 部分完成 | 比对后恢复到原稿件的新草稿。清空审核与预约，核对版本时间和媒体。拒绝过期的恢复和带旧版本标记的自动保存。仍需补齐多窗口实操和未保存撤销。 |
| D09 经营数据 | 部分完成 | 按全部咨询的必要字段计算，剔除来源查询参数。平均首次跟进仅计实际首次处理时间。访客、AI 引荐和会话归因仍需真实数据。 |
| D 批验收 | 部分完成 | 中英产品表单已实测桌面和手机端连续自动保存，三角色审核、定时发布、版本恢复与过期拒绝通过。完整角色页面矩阵、复杂历史素材及更多错误分支待补。 |
| 总验收 | 部分完成 | 2026-12-13 隔离环境复验通过。单测 114/114，内容校验无错误或警告，构建 259/259，发布 107/107，浏览器复跑 63 通过、5 项按项目跳过、0 失败。详见[独立验收记录](./website-four-batches-acceptance-20261212.md)。 |

## 初验时的环境差异（历史记录）

- 本地 `.env.local` 配了 CMS 与 DATABASE_URL，首页命中 CMS `home-highlights`（`highlightsConfigured`），因此旧 e2e 的 `.home-case-feature` 断言失败；CI/干净库走 fallback 才会通过。
- 本地联系页走真实表单，不出现 `.inquiry-unavailable`，旧 e2e 中依赖「不可用占位」的用例按环境跳过/失败。
- 全量 e2e 本轮 18 passed / 2 skipped / 6 failed：4 条为上述首页断言，2 条为产品详情在本地 CMS 环境下的「不可用占位」分支（URL 与 `mode=quote` 断言已通过）。
