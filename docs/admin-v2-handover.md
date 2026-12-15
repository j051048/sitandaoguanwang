# 后台 V2 改版交接（已交付）

后台 V2 按已确认的四页原型落地：工作台、产品列表、产品编辑、审核队列，并补齐客户咨询收件箱。代码已提交并推送（后台提交 `75b1b7c`；当前 `main` 为 `87f4d6c`，另有未提交的首页轮播与学校选型入口改动）。生产部署仍需按发布流程执行。

> 当前按角色控制发布：管理员/审核员可直接发布，编辑只能保存草稿并提交审核；审核队列用于通过/退回。

## 已落地

| 模块 | 入口 | 改动 |
|---|---|---|
| 自定义导航 | 所有后台页 | 浅色侧栏、四个导航分区（工作台/内容/协作/工具）、真实计数、移动抽屉；注册为 Payload `admin.components.Nav` |
| 工作台 | `/admin` | 问候语、三张待办卡、最近编辑、站点状态、快捷开始、访问数据、内勤提示 |
| 产品列表 | `/admin/collections/products` | 自定义列表视图；状态页签、搜索、分类筛选、分页、真实封面/型号/状态/更新时间；移动端卡片化 |
| 产品编辑 | `/admin/collections/products/:id` | 中英文标签（英文为只读预览）、封面双比例预览、分组标题、保存/送审操作区；保留 Payload 原有字段与权限 |
| 审核队列 | `/admin/review` | 待审核/需修改、左侧队列+右侧差异、线上/待审封面并排、审核意见、通过/退回 |
| 客户咨询 | `/admin/inquiries` | 收件箱式列表、搜索、联系人/需求/来源、跟进状态与记录、转线索；保留原集合列表兜底 |
| 工具页 | `/admin/seo`、`/admin/ai` | 统一用 `AdminShellView` 外壳接入新导航；业务内容保持原实现 |

## 关键文件

新增：

- `src/cms/AdminNav.tsx`
- `src/cms/AdminShellView.tsx`
- `src/cms/ProductListView.tsx`
- `src/cms/ProductLocaleTabs.tsx`
- `src/cms/ReviewQueueView.tsx`、`ReviewDecision.tsx`、`ReviewQueuePage.tsx`
- `src/cms/InquiryInboxView.tsx`、`InquiryInboxPage.tsx`
- `src/cms/SeoAuditPage.tsx`、`AiDraftPage.tsx`
- `src/app/api/review/route.ts`
- `src/app/api/inquiries/action/route.ts`
- `src/app/(payload)/admin-shell.css`

修改：

- `src/payload.config.ts`：Nav、views、产品 list view
- `src/cms/EditorHome.tsx`：工作台重写
- `src/cms/collections.ts`：产品语言提示/封面预览 UI 字段、listView
- `src/app/(payload)/layout.tsx`、`admin/importMap.js`
- `tests/e2e/compact-site.spec.ts`：语言切换前等待网络空闲，消除 dev 首编译 flake

## 验证

- `npm run check`：通过
- `npm test`：54/54
- `ALLOW_NON_PUBLIC_BUILD=true npm run build`：通过
- `PLAYWRIGHT_INQUIRY_MODE=database npm run test:e2e`：当前 26 通过 / 2 跳过 / 0 失败（含校园专题入口）
- 生产构建下 `next start` 实测登录、工作台、产品列表、产品编辑、审核、咨询五个页面均 200，桌面无横向溢出；校园页与产品侧栏场景入口同样 200。
- 移动端 390/320 实测工作台、产品列表、编辑、审核、咨询均无横向溢出；咨询状态页签不再逐字换行。

截图在 `.local/admin-final-*.png`；原型基准在 `.local/admin-redesign/`，只作设计参考，不进入构建。

## 已知限制

- 产品字段没有启用 Payload localization，英文标题/摘要由 `content-en` 语言包维护；编辑页的 English 标签是“只读预览 + 打开英文页面”，不会写入英文正文。
- 产品列表暂未接批量导入/批量操作；分页、状态、搜索、分类筛选、移动端卡片已可用。
- 咨询负责人暂未做人员选择器；跟进状态、记录、转线索已接真实接口。
- 审核页的差异展示聚焦封面、标题、摘要；完整字段级 diff 仍以版本记录/编辑页为准。
- 旧 Payload 集合列表仍保留，便于管理员兜底；导航默认指向新页面。
- 工作台访问数据仍取决于 `ANALYTICS_PROVIDER` 等环境变量，未配置时显示接入提示，不造假数。

## 当前评审方式

1. 启动本地：`npm run dev:local`（或沿用当前隔离库环境）。
2. 打开 `http://localhost:3399/admin`，用本地管理员登录。
3. 按「工作台 → 产品 → 编辑 → 审核 → 客户咨询」顺序检查。
4. 生产发布、正式账号和真实客户数据仍需按部署文档单独确认。
