# 厦门斯坦道科学仪器股份有限公司 - 官方网站

> 2026-12-15：公开站已改造成斯坦道官网，说明见 [docs/spaq-rebrand.md](docs/spaq-rebrand.md)。以下旧说明中关于公开官网功能的描述已不再适用；内容管理、部署和运维相关章节仍可作为后台/基础设施参考。

<p align="center">
  <strong>智能检测装备 · 行业数字监管 · 校园食品安全</strong>
  <br />
  厦门中合众科技有限公司（Zhonghezhong Technology）官方企业门户与内容管理系统（CMS）代码仓库。
</p>

---

## 📖 项目简介

本仓库为**厦门中合众科技有限公司**（简称“中合众科技”）官方网站及内容运营中心。公司面向公检、食品安全、农业农村、工业检测与校园食安等场景，提供现场快检装备、实验室分析仪器、执法取证装备和数字化监管平台。

站点同时服务两类使用者：

- **访客**：了解公司、产品、行业方案、案例，完成产品选型与在线咨询。
- **内容运营人员**：在工作台维护产品、文章、方案、案例、资料、客户咨询与网站体检。

当前版本已包含校园食安专题“AI 阳光智慧食堂”、首页轮播 CMS、后台 V2 导航与工作台、产品列表/编辑、审核队列、客户咨询收件箱、SEO 检查、AI 草稿、线索、知识库、审计与定时发布。

---

## 🛠️ 技术栈

- **前端**：Next.js 16.5.1（App Router、Cache Components）+ React 19.3.1 + TypeScript Strict
- **内容管理**：Payload CMS 3.94.2（Lexical 富文本、版本/草稿、自定义后台视图）
- **数据库**：PostgreSQL 14+（生产建议 18；本地可使用 `embedded-postgres`）
- **样式**：Tailwind CSS 4 + 项目自有 CSS（`src/app/(site)/globals.css`、`refinements.css`、`src/components/*.css`）
- **表单与校验**：Zod 4
- **测试**：Node Test + Playwright；生产构建前有 CMS schema 检查

---

## 🌟 当前功能

### 官网

- **首页**：校园食安主视觉、后台可维护的“检测与监管如何落地”轮播、业务定位、行业与场景入口、产品中心、应用案例、公司信息。
- **校园食安专题**：`/solutions/school-food-safety` 与 `/en/solutions/school-food-safety`，首屏直接回答“已有设备能否沿用/第一期先做什么/校内谁负责”，包含三端协同、八项能力、食堂一天流程、台账与岗位视角、配套设备与试点路径；设备卡可进入 EFD-F1150 详情。
- **解决方案**：公检、食安监管、农业执法、工业在线、检测装备、定制开发；索引页顶部为校园食安+行业方案轮播，按行业选择内含校园食安板块。
- **产品中心**：35 款产品，支持分类、搜索、比较、详情、参数、下载、打印和咨询带入型号/来源页；左侧有校园食堂场景配置入口。
- **内容栏目**：案例、新闻洞察、关于我们、资质、技术与研发、联系、隐私、搜索。
- **中英文双语**：中文无前缀，英文 `/en`；`localeHref` 保持当前页面与操作上下文。

### 咨询与客户跟进

- 产品/方案/对比页把型号、主题和来源页带入联系表单；校园场景区分“学校平台演示”“现有设备接入评估”“具体机型”三类主题。
- 同源、字段、大小与蜜罐校验；可信 IP 限流；`requestId` 幂等；成功后生成 `ZHZ-YYYYMMDD-XXXXXXXX` 回执。
- 通知先入库后发送；失败不影响访客回执，由 Cron 重试；后台显示通知状态。
- 后台“客户咨询”收件箱支持跟进状态、记录和转为线索。

### 后台 V2

后台 `/admin` 按任务组织为四个导航分区：

1. **工作台**：今日待办、最近编辑、站点状态、快捷开始、访问数据。
2. **内容**：首页轮播、产品、文章、方案、案例、资料、图片与文件。
3. **协作**：审核、客户咨询、跟进单。
4. **工具**：网站体检、写稿助手、账号权限、公司信息、公司资料库、操作记录、体检记录。

产品列表有“全部/已发布/草稿/待审核/需修改”页签、搜索、分类、分页和移动端卡片；产品编辑保留 Payload 表单与权限，并提供中文/English 预览、封面双比例预览和发布前检查。

后台按角色控制发布：管理员/审核员可直接发布，编辑只能保存草稿并“提交审核”，不能直接发布或撤下公开内容。首页轮播等高频内容提供封面、标题、简介、关联页和排序维护，并显示桌面/手机实际裁切预览。详见 [后台操作手册](docs/admin-editing.md)。

### 质量与运维

- `/admin/seo` 检查代表页面/问题测试页，结果保存在 `seo-audits`；页面输出 Organization/WebSite/Product/Article/Service JSON-LD。
- `/admin/ai` 仅在配置模型与数据策略后启用，生成文章草稿，不直接发布。
- 知识库分 public/internal/confidential；公开接口不返回正文与内部备注。
- 定时发布五类内容（含资料下载），默认关闭；手动与定时共用质量校验。
- 学校专题记录 `school_topic_enter`、`school_equipment_view`、`school_inquiry_start`、`school_inquiry_success` 四个无 PII 事件；未配置统计时自动 no-op。
- `GET /api/health`、`scripts/healthcheck.mjs`、`scripts/db-backup.mjs`、操作日志与审计。

---

## 📂 目录结构

```text
├── docs/                      # 当前规范、交接记录与历史审计
├── public/                    # 图片、图标等静态资源
├── scripts/                   # 构建、迁移、验证、备份与本地开发辅助
├── src/
│   ├── app/
│   │   ├── (payload)/         # Payload 后台路由、自定义导航与后台样式
│   │   ├── (site)/            # 中文官网
│   │   ├── (english)/en/      # 英文官网
│   │   ├── preview/           # 后台草稿预览
│   │   └── api/               # 咨询、审核、线索、Cron、健康检查、SEO 等
│   ├── cms/                   # 集合、后台视图、工作流与权限
│   ├── components/            # 页面组件、表单、产品/方案/案例组件
│   ├── data/                  # 种子数据与英文内容层
│   ├── lib/                   # i18n、内容合并、SEO、工作流、查询等
│   ├── migrations/            # Payload 数据库迁移
│   └── payload.config.ts      # CMS 核心配置
├── tests/                     # 单元与 Playwright 端到端测试
└── ...
```

---

## 🚀 快速开始

### 环境要求

- **Node.js**：`^22.23.5 || ^24.22.3 || >=26.13.1`（CI 使用 Node 22.23.5）
- **npm**：随 Node 安装
- **PostgreSQL**：14+；生产建议与 `pg_dump` 同主版本，当前验证使用 18.4

### 1. 安装依赖

```bash
git clone https://github.com/j051048/-.git
cd -
npm ci
```

### 2. 配置环境变量

```bash
cp .env.example .env.local
```

本地常用变量：

| 变量 | 说明 |
| --- | --- |
| `DATABASE_URL` | PostgreSQL 连接串；未配置时前台使用内置内容，咨询关闭 |
| `PAYLOAD_SECRET` | 至少 32 字符；会话、IP 摘要等使用 |
| `NEXT_PUBLIC_SITE_URL` | 站点源地址；本地 `http://localhost:3399`，影响 canonical/sitemap/CSRF |
| `INQUIRY_TRUSTED_PROXY_HEADER` | 自托管生产必填，如 `x-real-ip`；代理必须覆盖该头 |
| `CRON_SECRET` | 通知重试与定时发布接口的 Bearer 密钥 |
| `SCHEDULED_PUBLISH_ENABLED` | `true` 时启动自托管每分钟定时发布循环，默认关闭 |
| `SITE_INDEXABLE` | 正式站 `true`；本地预览保持 `false` |

完整变量、代理、通知、备份和 SEO 说明见 [部署与验收](docs/deployment.md)。

### 3. 初始化数据库

```bash
NODE_ENV=production npm run migrate
NODE_ENV=production npm run seed
```

`seed` 不覆盖已有内容。已有库补充产品参数使用：

```bash
npm run sync:parameters            # 预览
npm run sync:parameters -- --apply # 仅填原文可核对的空参数
```

### 4. 本地开发

```bash
npm run dev:local   # 内置 embedded-postgres + seed + Next dev
# 或
npm run dev
```

默认访问：

- 官网：`http://localhost:3399`
- 后台：`http://localhost:3399/admin`

### 5. 构建与生产

```bash
npm run check
npm test
npm run verify:content
npm run verify:release   # 先启动本地生产构建，默认 http://127.0.0.1:3400
npm run build
npm run start
```

`npm run build` 在正式构建时要求 `NEXT_PUBLIC_SITE_URL` 为公开 https 且 `SITE_INDEXABLE=true`；仅本地静态预览可用：

```bash
ALLOW_NON_PUBLIC_BUILD=true npm run build
```

---

## ✅ 验证命令

| 命令 | 内容 |
| --- | --- |
| `npm run check` | TypeScript 静态检查 |
| `npm test` | 单元测试（当前 54 项） |
| `npm run verify:content` | 产品/方案/案例/文章、图片、参数来源与双语覆盖 |
| `npm run check:cms-schema` | 只读检查数据库表/工作流列 |
| `npm run build` | 生产构建；包含 CMS schema 检查 |
| `npm run test:e2e` | Playwright 端到端（当前 26 通过 / 2 跳过） |
| `npm run verify:backend` | 独立临时库的生产迁移、seed、CMS 权限、咨询、通知、缓存、发布全链路 |
| `npm audit --omit=dev` | 生产依赖审计，当前 0 漏洞 |

真实数据库跑 e2e 时：

```bash
PLAYWRIGHT_BASE_URL=http://localhost:3399 \
PLAYWRIGHT_INQUIRY_MODE=database \
npm run test:e2e
```

`PLAYWRIGHT_BASE_URL` 必须与 `NEXT_PUBLIC_SITE_URL` 同源，否则 Cookie 写入会被 Payload CSRF 白名单拒绝。

---

## 📚 文档索引

目录总览：[docs/README.md](docs/README.md)。

### 当前规范

| 文档 | 内容 |
| --- | --- |
| [docs/deployment.md](docs/deployment.md) | 环境变量、迁移、构建、通知、定时发布、SEO、健康检查、备份、上线清单 |
| [docs/admin-editing.md](docs/admin-editing.md) | 当前后台四分区导航、直接发布、产品/内容/咨询/审核操作 |
| [docs/i18n.md](docs/i18n.md) | 中英文路由、文案分层、新增内容翻译流程、术语 |
| [docs/product-parameter-review.md](docs/product-parameter-review.md) | 35 款产品公开参数的来源、边界与待确认项 |
| [docs/admin-v2-handover.md](docs/admin-v2-handover.md) | 后台 V2 的页面、文件、验证与已知限制 |
| [docs/school-food-safety.md](docs/school-food-safety.md) | 校园食安专题的结构、来源、对外边界、入口与素材 |

### 历史记录

以下文档记录当时阶段，保留复盘价值；当前操作以“当前规范”与代码为准。

| 文档 | 内容 |
| --- | --- |
| [docs/first-batch-handover.md](docs/first-batch-handover.md) | 咨询链路、公开信息、首屏与产品图 |
| [docs/second-batch-handover.md](docs/second-batch-handover.md) | 编辑/审核/预览/版本/回收站 |
| [docs/third-batch-handover.md](docs/third-batch-handover.md) | SEO、线索、定时发布、知识库、AI、审计 |
| [docs/quality-upgrade-handover.md](docs/quality-upgrade-handover.md) | 四批质量升级总交接 |
| [docs/admin-ui-audit.md](docs/admin-ui-audit.md) | 后台 UI 审计（V2 前） |
| [docs/ui-ux-audit-2026-12-09.md](docs/ui-ux-audit-2026-12-09.md) | 官网/后台 UI/UX 审计（2026-12-09） |
| [docs/product-review-2026-09-28.md](docs/product-review-2026-09-28.md) | 2026-09-28 产品与安全审查 |
| [docs/product-fixes-2026-09-28.md](docs/product-fixes-2026-09-28.md) | 2026-09-28 修复记录 |

---

## 🏢 公司信息

- **公司全称**：厦门中合众科技有限公司
- **总部地址**：厦门市产业技术研究院 · 集美大道1300号创新大厦22层
- **联合实验室**：中国科学院厦门稀土材料研究所4号5楼
- **联系电话**：0592-2112990
- **联系邮箱**：info@zhz-tech.com
- **官网**：[https://zhz.flydao.top](https://zhz.flydao.top)

---

## 📄 许可证

本项目源代码及相关文档版权归厦门中合众科技有限公司所有，仅供内部开发与维护使用。
