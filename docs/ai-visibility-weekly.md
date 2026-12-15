# AI 与搜索可见性周检表

> 目的：确认目标页面能被搜索引擎与 AI 搜索入口抓到并理解。每格只填实测结果，没测就写「未测」，不用推测代替证据。
> 站点：https://zhz.flydao.top（正式域，`SITE_INDEXABLE=true` 时才允许抓取；预览域默认全禁）。
> 执行频率：每周一次；换版或新增页面当天加测一次。

## 四个问题（客户会怎么问）

| # | 中文问题 | 英文问题 | 期望落点 |
| --- | --- | --- | --- |
| 1 | 学校食堂食品安全平台能做什么？ | What does a school kitchen food-safety platform do? | `/solutions/school-food-safety` |
| 2 | 学校食堂留样柜和留样仪怎么选？ | Sample cabinet or sample scale for a school kitchen? | `/solutions/school-food-safety#sample-selection`、`/support/school-kitchen#retention` |
| 3 | 校园食堂快检设备怎么配置？ | How are rapid-testing devices configured for a school kitchen? | `/products/category/rapid-testing`、`/solutions/school-food-safety#school-equipment` |
| 4 | 学校食堂带量食谱怎么公示？ | How are quantified school menus published to families? | `/solutions/school-food-safety#workflow`、`/support/school-kitchen#menu` |

## 本周记录（YYYY-MM-DD）

填写方式：在对应引擎里原样输入问题，记录是否出现本站、出现的是哪个 URL、回答是否准确引用；四列都填「未测」时整行视为未执行。

| 引擎 | Q1 | Q2 | Q3 | Q4 |
| --- | --- | --- | --- | --- |
| 豆包 | 未测 | 未测 | 未测 | 未测 |
| Kimi | 未测 | 未测 | 未测 | 未测 |
| DeepSeek | 未测 | 未测 | 未测 | 未测 |
| ChatGPT（含联网搜索） | 未测 | 未测 | 未测 | 未测 |

记录格式示例（实测后替换「未测」）：`出现，/solutions/school-food-safety，准确` / `未出现` / `出现旧站 gw.zhz-tech.com，需处理`。

## 抓取侧核对（每月至少一次）

| 项目 | 检查方式 | 期望 | 本周结果 |
| --- | --- | --- | --- |
| robots.txt 允许路径 | `curl -s https://zhz.flydao.top/robots.txt` | 正式域 `Allow: /`，后台/接口/预览/搜索/对比被禁；Baiduspider/Bytespider/KimiBot 按 `publicPaths` 放行；GPTBot/ClaudeBot/CCBot/Google-Extended 全禁 | 未测 |
| sitemap 覆盖 | `curl -s https://zhz.flydao.top/sitemap.xml` | 含 `/solutions/school-food-safety`、`/support/school-kitchen` 及中英对应页 | 未测 |
| 页面 canonical | 查看上述两页源码 | 指向自身正式域 URL，不带预览参数 | 未测 |
| 预览防抓 | 预览域/带 `?preview=` 的页面 | `noindex` 或 `X-Robots-Tag`，不进入 sitemap | 未测 |
| 关键图可抓 | 打开校园页两处主图 | 200，非懒加载占位，有 alt | 未测 |

## 发现问题时的处理顺序

1. 先确认是抓取问题还是内容问题：用 `scripts/probe-monitor.mjs --base=https://zhz.flydao.top` 看页面与关键资源是否 200。
2. 抓取规则回归：`node scripts/verify-release.mjs`（需本地生产构建 + `SMOKE_BASE_URL`），确认 robots 与 sitemap 断言同时成立。
3. 内容缺失：按 `docs/school-content-coverage.md` 的缺口清单补资料，不先写“正在接入/全覆盖”这类无依据文案。
4. 记录到本表并在下一次周检复查，不覆盖历史行。
