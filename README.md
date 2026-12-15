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
- 原基座的校园食安专页已替换为斯坦道对应内容；旧 `/solutions/school-food-safety/selector` 与 `/support/school-kitchen` 通过 308 重定向到 `/solutions/346` 与 `/support`。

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
- 公开页面当前由静态数据层驱动，不依赖数据库；原基座的 Payload 后台、旧数据与旧页面组件仍保留在仓库中作技术参考。旧 CMS 数据不会影响公开站渲染。

## 本地开发

要求 Node.js `^22.23.5 || ^24.22.3 || >=26.13.1`。

```bash
npm ci
cp .env.example .env.local
npm run dev
```

- 本地访问：`http://127.0.0.1:3000`
- `npm run dev:local` 仍保留基座自带的 embedded-postgres 启动方式，访问端口为 `3399`。
- 本地 `NEXT_PUBLIC_SITE_URL` 改为本地地址；`.env.example` 中预置的是生产域名。

## 环境变量（生产）

| 变量 | 说明 |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 生产站点源地址，设为 `https://www.spaq.com.cn` |
| `SITE_INDEXABLE` | 生产设为 `true`；为 `false` 时 robots 与页面均为 noindex |
| `DATABASE_URL` | 仅在使用基座 CMS / 咨询入库时需要；静态内容预览可留空 |
| `PAYLOAD_SECRET` | 使用 Payload 后台时需要 |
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

构建前会自动检查 CMS schema；纯静态预览请勿配置不可用的 `DATABASE_URL`。

## 旧站迁移

`next.config.mjs` 中保留了目标原站（`www.spaq.com.cn`）的 308 重定向规则：

- `/Water/list.aspx`、`/sea1/list.aspx`、`/FoodSafety/list.aspx` 等栏目页 → 对应产品分类
- `/solutions/info.aspx?itemid=...` → `/solutions/<id>`
- `/caseshowcase/list.aspx`、`/companynews/info.aspx` 等 → 案例 / 新闻页
- 详情页保留原 `itemid`，未知参数原样保留

## 说明与边界

- 公开站不展示业务邮箱；联系页面提供 400-855-8955 与销售热线 18655409318。
- 公开内容为静态导入数据；新增/修改产品与新闻需要更新 `src/data/spaq` 或接入自己的内容数据层，旧后台内容不会自动同步到前台。
- 原基座其他功能（CMS、审核工作流、校园选型器、问卷、知识库等）仍存在于代码中，部分仅供内部或测试使用；正式上线前可根据需要清理。
- `docs/` 中为原基座的技术文档，部分仍使用旧公司名称与旧业务流程，仅作历史/技术参考。
