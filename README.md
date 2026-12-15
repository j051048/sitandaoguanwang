# 厦门斯坦道科学仪器股份有限公司 · 官网

基于原企业官网基座改版的斯坦道官网。保留基座的前端视觉、组件体系与信息架构，将公开内容整体替换为厦门斯坦道科学仪器股份有限公司（Xiamen Standards Scientific Instruments Co., Ltd.，以下简称“斯坦道”）的品牌、产品、解决方案、案例、新闻与资料。

## 站点结构

公开站沿用基座的 6 个一级导航：

| 导航 | 路由 |
| --- | --- |
| 解决方案 | `/solutions` |
| 产品中心 | `/products` |
| 技术与研发 | `/research` |
| 应用案例 | `/cases` |
| 新闻洞察 | `/insights` |
| 关于我们 | `/about`（含 `/about/qualifications`；另有 `/support`、`/contact`） |

- 产品分类 5 个：走航海洋生态监测仪、原位海洋监测装备、海水养殖监测仪器、入海口在线监测仪、食品安全检测仪器。
- 产品 38 个、解决方案 20 个（6 组）、案例 32 个、公司新闻 37 条。
- 中文站无前缀；英文镜像沿用 `/en/...`。
- 站内搜索 `/search`、产品对比 `/compare`、资料下载 `/support` 保留基座交互。
- 原基座的校园食安专页已替换为斯坦道对应内容；旧 `/solutions/school-food-safety`（含 `/selector`）与 `/support/school-kitchen` 通过 308 重定向到 `/solutions/346` 与 `/support`。

## 技术栈

- Next.js 16.5.1（App Router、Cache Components）+ React 19.3.1 + TypeScript Strict
- Payload CMS 3.94.2 + PostgreSQL + Tailwind CSS 4
- Node Test + Playwright

## 数据与素材

- 公开内容适配层：`src/lib/sitandao.ts`
- 目标站抓取数据：`src/data/spaq/*.json`（产品、方案、案例、新闻、分类、官网资料、首页轮播）
- 目标站图片：`public/spaq/media/`（完整图 + 缩略图）
- 品牌与页面素材：`public/spaq/brand/`（Logo、二维码、历史沿革、服务流程图、首页主视觉）
- 公司资料：`public/spaq/materials/`（食品安全仪器、8100 劣质油、iSEA 资料）与 `src/data/spaq/materials.json`
- 公开页面由 Payload CMS 驱动，读不到 CMS 时显示空目录/联系信息而不会回退到旧公司数据。`src/data/spaq/*.json` 是首次导入 CMS 的种子数据，仅在运行 `npm run import:target` 时使用。
- 页面框架文案（首页、公司简介、研发、服务与资料、隐私声明与使用条款）存放在 Payload 的 5 个页面 global 中，可在后台“页面内容”分组下编辑。

## 本地开发

要求 Node.js `^22.23.5 || ^24.22.3 || >=26.13.1`。

```bash
npm ci
cp .env.example .env.local
npm run dev
```

- 本地访问：`http://127.0.0.1:3000`
- 后台：`http://127.0.0.1:3000/admin`。首次空库需要创建管理员；已有库可在后台“用户”中维护账号。
- `npm run dev:local` 仍保留基座自带的 embedded-postgres 启动方式，访问端口为 `3399`。
- 本地 `NEXT_PUBLIC_SITE_URL` 改为本地地址；`.env.example` 中预置的是生产域名。
- 导入/同步公开内容（幂等，不覆盖后台已保存的页面内容）：

```bash
npm run import:target
```

- Payload schema 变更后重新生成类型：

```bash
npm run generate:types
```

## 环境变量（生产）

| 变量 | 说明 |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 生产站点源地址，设为 `https://www.spaq.com.cn` |
| `SITE_INDEXABLE` | 生产设为 `true`；为 `false` 时 robots 与页面均为 noindex |
| `DATABASE_URL` | CMS 内容库；公开站读取产品、方案、案例、新闻与页面资料 |
| `PAYLOAD_SECRET` | 后台登录与数据校验必填 |
| `FORCE_HTTPS` | 反向代理未强制 HTTPS 时设为 `true` |

`NEXT_PUBLIC_SITE_URL` 与 `SITE_INDEXABLE` 在构建期读取，修改后需要重新构建。

## 构建与验证

```bash
npm run check       # TypeScript
npm run lint        # ESLint
npm test            # Node 测试
npm run build       # 生产构建
```

本地静态预览可以显式放行非公开域名构建：

```bash
ALLOW_NON_PUBLIC_BUILD=true npm run build
```

构建前会自动检查 CMS schema；修改 `src/cms/collections.ts` 或 `src/cms/page-content.ts` 后要先同步数据库 schema 并重新生成类型。

## 旧站迁移

`next.config.mjs` 中保留了目标原站（`www.spaq.com.cn`）的 308 重定向规则：

- `/Water/list.aspx`、`/sea1/list.aspx`、`/FoodSafety/list.aspx` 等栏目页 → 对应产品分类
- `/solutions/info.aspx?itemid=...` → `/solutions/<id>`
- `/caseshowcase/list.aspx`、`/companynews/info.aspx` 等 → 案例 / 新闻页
- 详情页保留原 `itemid`，未知参数原样保留

## 内容维护

- 后台编辑后点击“保存草稿”或“发布”即可生效；内容保存/发布时会自动清理公开站缓存标签（`catalog`、`site-pages`）。修改页面 global 后对应路径立即重新验证。
- 产品、方案、案例、新闻和资料页由发布状态控制；公开缓存最长 30 秒，可用“发布”或后台的重新验证操作立即刷新。
- 产品分类、分类图标、6 组解决方案/案例分组及导航结构是代码中固定的信息架构，不是后台集合；如需增删栏目需要改代码。
- 目标官网的 3 份 DOCX 资料通过“资料”集合的 `fileUrl` 指向 `public/spaq/materials/`，后台可改链接与说明；若要上传 DOCX 原文件，需要扩展媒体库 MIME 与大小限制。
- 公开站不展示业务邮箱；联系页面提供 400-855-8955 与销售热线 18655409318。
- `docs/` 中为原基座的技术文档，部分仍使用旧公司名称与旧业务流程，仅作历史/技术参考。
