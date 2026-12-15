# 2026-12-13 四批 24 项优化 · 总验收报告

- 基线提交：`22ac3d82c745dfdb23ddd96cbb4aa235183db4a6`（22ac3d8）
- 任务书：`.local/prompt-24/prompt.md`（附件副本，未入库）
- 逐项状态表与证据索引：`docs/optimization-20261213-handover.md`（24 行）
- 本轮范围：仅本地实施。未提交、未推送、未部署、未改正式库、未发真实通知、未动正式域名。
- 证据目录：`.local/evidence-20261213/`（已按 `.local/` 忽略，不含密钥）

## 一、结论摘要

| 状态 | 数量 | 编号 |
| --- | --- | --- |
| 已实测通过 | 3 | A01、A02、B01 |
| 部分完成 | 21 | 其余全部（缺口逐项见交接表最后一列） |
| 未通过 | 0 | — |
| 待外部验证 | 0（计入“部分完成”的备注） | 外部条件项见第四节 |
| 未执行 | 0 | — |

24 项代码、迁移、单元测试均已完成；A/B/C/D 四批各自的自测、修复与记录已执行。**没有发现需要阻止进入人工发布评审的数据丢失、越权、覆盖、泄露或迁移破坏问题。**

## 二、命令与最终结果

| 命令 | 结果 | 证据 |
| --- | --- | --- |
| `npx tsc --noEmit` | 通过（0 错误） | 会话记录 |
| `npm test` | **204 tests / 204 pass / 0 fail**（48 个测试文件，基线 114） | 会话记录 |
| `npm run lint` | **0 errors / 61 warnings**（`--max-warnings 61` 不下降门禁通过） | `eslint.config.mjs` |
| `npm run test:coverage` | 核心 16 模块 all **95.78% lines / 87.26% branches / 93.48% functions** | 脚本输出 |
| `npm run verify:content` | **0 错误 0 警告**（28 款、122 个中英对照字段） | 会话记录 |
| `npm run build`（`ALLOW_NON_PUBLIC_BUILD=true ZHZ_VERIFY_BUILD=1`） | **228/228 页**生成成功（资料下载改为按需动态后减少 31 页） | `.local/evidence-20261213/build-final2.log` |
| `npm run verify:backend` | **全部 PASS**：空库迁移幂等、seed/鉴权/CMS 权限/发布撤回、参数同步、六列表、四种咨询回执、HTTP 持久化/跨 IP 幂等/冲突重试/配额、webhook 成功失败重试/稳定幂等头/并发 cron/次数上限、回访并发/改期/取消/重试/25 条积压、设置缓存失效、生产 HTTP 发布与撤回 | 会话输出（末尾 “Disposable services stopped”） |
| `SMOKE_EXPECT_INDEXABLE=false npm run verify:release` | **107/107 通过**（连库生产构建） | `.local/evidence-20261213/verify-release-final.log` |
| `node scripts/site-checks.mjs` | **42/42 通过** | `.local/evidence-20261213/d05/site-checks-final.json` |
| `npm run test:e2e`（静态预览默认模式） | **39 通过 / 6 失败 / 25 跳过**；6 条为需连库表单的 `inquiry-modes`，在连库模式单独跑 **6/6 通过** → 合并 45 通过 / 0 失败 / 25 跳过 | `.local/evidence-20261213/e2e/playwright-static.json`、`playwright-inquiry-modes-db.json` |
| `node scripts/analytics-verify.ts` | 11/11 与独立 SQL 核对一致（527 条虚构数据，跑完已清理） | `.local/evidence-20261213/d06/analytics-verify.json` |
| `node scripts/load-test.mjs` | 读场景 1/5/10：home p95 16.9/9.3/13.8ms、catalog 33.6/66.2/129.6ms、detail 33/49.5/88.4ms、search 33.4/63.8/111ms、school 16.6/11.4/19.3ms，错误率 0%；咨询写 p95 21.9/39.3/59.7ms，错误率 0% | 会话输出（脚本可复跑） |
| `node scripts/perf-audit.mjs --throttle --runs=3` | 4×CPU+120ms+500KB/s：桌面首屏 JS 179.93–189.35KB、LCP 683–1341ms、CLS 0；手机 170.74–184.17KB、LCP 558–1544ms、CLS 0；最长任务 108.5–172.5ms | `.local/evidence-20261213/perf/perf-*.json` |
| `npm run backup:bundle -- create/inspect/restore/prune` | 480,819 字节加密包在全新空库完整恢复（各表记录数一致、媒体哈希一致）；错口令/篡改包安全失败；prune 只留最新 | `.local/evidence-20261213/{create.json,restore3.json,prune/}` |
| `git diff --check` | 通过（已修 `tsconfig.json` 行尾空白） | 会话记录 |

### e2e 的 25 条跳过（如实列出原因，未当作通过）
- `school-selector*.spec.ts`（12 条）：本地 `NEXT_PUBLIC_SCHOOL_SELECTOR` 未开启，选型器为未启用态。
- `review-flow`、`inquiry-details`、`bilingual-draft`（10 条）：需连库且需临时三角色/管理员会话，属隔离环境用例。
- `compact-site` 2 条：需要“已导入目录的 CMS”夹具（无 JS 目录与窄屏溢出在有数据的构建里验证）。
- `school-selector-inquiry` 1 条：需隔离通知接收器与空库。

## 三、24 项逐项结果（一行版）

- **A01 已实测通过**：任务锁集中登记 `76134412/76134413/76134416`，`withCronLock` 在解锁未确认时销毁连接；verify:backend 两次并发回访 + 并发 cron + 发布/撤回通过。
- **A02 已实测通过**：待发状态与业务行同表、90s 租约条件回写、退避 0/30…900s、上限 5、改期换幂等键；verify:backend 25 条积压两次并发全部送达、attempts=5 后不再投递、幂等键稳定。
- **A03 部分完成**：`x-zhz-draft-version` 服务端 409 + `pg_advisory_xact_lock` 串行化；冲突时保留本页输入、暂停自动保存、可对比/重新保存/放弃；e2e 两人交错保存断言已加，缺真人在两个浏览器里的截图。
- **A04 部分完成**：原件 sha256 存受控目录（匿名 401）、公开只给重编码/衍生图、后台显示大小与校验值、删除前 6 集合引用扫描 409；13 条单测通过，缺浏览器端“上传→换图→公开页只加载 card 版”整栈截图。
- **A05 部分完成**：中英正文/SEO/参数逐值/图片缩略图/顺序变化差异，恢复为同编号新草稿并留历史与审计，未保存修改可撤销；12 条单测；缺整栈浏览器回执。
- **A06 部分完成**：加密包 + 清单 + 空库恢复 + 负例 + prune 均实测；缺异地第二存储与正式服务器恢复（外部条件）。
- **B01 已实测通过**：首屏 JS 239.87KB → **190.3KB**（原生 dialog −17KB、zod 拆分与提交时动态 import、Button 去 cva/slot −10KB），≤200KB 达标。
- **B02 部分完成**：降速条件下最长任务 108.5–172.5ms（任务书约 564ms 未复现），LCP 558–1544ms；十问深链/选型/咨询的交互回执部分由 e2e 覆盖（选型器未启用，跳过 12 条）。
- **B03 部分完成**：移除 `loading.tsx` 后无 JS 正文恢复可读；目录区 `min-height:520px`；全部断言页 CLS 0；仍缺慢图/字体切换的元素级明细。
- **B04 部分完成**：`PendingSubmit` 提供 pending/禁用/8s 兜底，提交前做原生约束校验；咨询 requestId 幂等；弱网连续点击/乱序响应回执未跑。
- **B05 部分完成**：`/_next/image` 返回 AVIF/WebP + 31536000 immutable，卡片按 `sizes` 出候选、仅详情首图预加载；真实下载字节表待最终固化。
- **B06 部分完成**：采样默认关闭、DNT 尊重、路由模板聚合、样本<20 显示“暂无足够数据”、限流与失败隔离、后台汇总限登录；真实用户 P75 待上线观测。
- **C01 部分完成**：服务端筛选/搜索/分页（每页 20，counts 一次返回），重复联系方式只提示不合并，请求自增 id 丢弃过期响应；一万条数据下的首屏量与耗时未采。
- **C02 部分完成**：列表/站点地图/静态参数改用字段投影 + `use cache`；总返回体积 668,512B → 419,202B（−37.3%）、28.8ms → 16.1ms；详情页仍取完整目录。
- **C03 部分完成**：盘点 payload 5 / 咨询 2 / cron 1 / rum 1；5/10/20 并发 p95 32.3/46.6/65.9ms、0 错误；结论保留默认值并写明再评估条件（未按任务书禁止的方式直接改 10–15）。
- **C04 部分完成**：单行 JSON 日志 + 敏感字段脱敏 + 告警 30 分钟去重 + 恢复提示；`/api/health` 公开分支不暴露库名，`?detail=1` 需登录；库不可用/慢查询演示未跑。
- **C05 部分完成**：脚本默认拒绝非回环目标/库/接收器；读场景 1/5/10 各 30s、真实 `/search?q=FD` 断言业务命中；读 P95≤300ms、咨询落库 P95≤800ms、错误率<0.1% 三项达标；未验证同幂等重复落库为 0（脚本已按幂等键设计）。
- **C06 部分完成**：ESLint（Hooks 规则 error）+ 覆盖率门禁 + CI 接入，lint 0 error/61 warning 不下降；覆盖率 95.78/87.26/93.48；`version-diff` 分支 77.67% 仍低于模块阈值 80%。
- **D01 部分完成**：六组统一标识/顺序/中英/场景/关联产品/来源，专题页渲染；平台与快检关联真实产品，其余保留“接入咨询”不编 SKU；产品中心筛选与选型规则尚未复用同一映射。
- **D02 部分完成**：七款软件如实标 `productKind: software`、无型号隐藏、部署方式按真实参数或“按项目确认”，软件不进硬件对比与 Product 结构化数据；映射脚本 dry-run/重复 0 变更；seed 后整栈回执待补。
- **D03 部分完成**：首页轮播把校园内容排前（不改后台顺序）；资料夹 13 份逐份登记可公开/未采用原因，指标/价格/招标参数/学校名不采用；PDF 未能抽文，如实标“未读”。
- **D04 部分完成**：参数行中英按行 id 对齐、空提交不覆盖译文、缺译回退中文并提示、SEO 中英分列、译文变化使旧审批失效；后台上翻译覆盖率提示未做。
- **D05 部分完成**：十问加复核日期/公开范围/稳定锚点，FAQ 结构化数据与可见内容同源，中英问答服务端可读；canonical/hreflang/robots/sitemap 逐页断言通过；真实爬虫/收录/AI 引用待外部验证。
- **D06 部分完成**：经营数据改为数据库聚合（7/30/90 天、入口、来源页），北京时间分桶，527 条虚构数据 11 项核对通过；访客/搜索词/AI 引荐显示“暂无足够数据”。

## 四、仍可本地修复 vs 需外部条件

**可本地继续修（不影响本轮结论，建议下一轮）**
1. C06：`src/lib/version-diff.ts` 分支覆盖率 77.67% → 补测到 80%（模块阈值）。
2. D01：把六组映射接到产品中心筛选与选型规则目录（当前只在专题页）。
3. C02：详情页按需读取（当前仍取完整目录），并补发布/撤回后的逐页缓存验证。
4. B02/B03：补带元素级 layout-shift 明细与慢图/字体切换场景。
5. A04/A05：补浏览器端整栈截图（上传→换图→公开页只加载 card 版；两人冲突与恢复）。
6. D04：后台“翻译覆盖率/缺译提示”UI 半项。
7. C05：补“同一幂等键并发重试只落一条”的显式断言。

**需外部条件（本轮无法本地完成）**
- 正式域名 `https://zhz.flydao.top` 的最终响应、真实爬虫到访、外部搜索收录与 AI 引用（D05 五层证据的后三层）。
- 异地第二存储端与正式服务器恢复演练、30 天周期清理计划（A06）。
- 生产多实例下的连接预算与真实 RUM 样本（C03/B06）。
- 真实接收端按 `Idempotency-Key` 去重的能力确认（A02；文档已写明不承诺跨系统绝对一次）。
- 学校资料 PDF 正文（需人工/OCR 复核，D03 已如实标注未读）。

## 五、独立验收者：从零重跑的最短步骤

```bash
# 1. 环境
npm install
cp .env.example .env.local   # 填 DATABASE_URL / PAYLOAD_SECRET / NEXT_PUBLIC_SITE_URL / SITE_INDEXABLE

# 2. 静态检查与单测
npx tsc --noEmit && npm test && npm run lint && npm run test:coverage

# 3. 内容与构建（本地构建必须加开关）
npm run verify:content
ALLOW_NON_PUBLIC_BUILD=true ZHZ_VERIFY_BUILD=1 npm run build

# 4. 生产形态服务 + 公开面检查
ZHZ_VERIFY_BUILD=1 node node_modules/next/dist/bin/next start -p 3411 &
SMOKE_BASE_URL=http://127.0.0.1:3411 node scripts/verify-release.mjs
node scripts/site-checks.mjs --base http://127.0.0.1:3411 --out .local/site-checks.json

# 5. 隔离端的后端并发/迁移证据（会自建一次性库并在结束时清理）
node scripts/verify-backend.mjs

# 6. 浏览器用例（静态预览默认；连库表单用 database 模式）
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3411 node node_modules/@playwright/test/cli.js test
PLAYWRIGHT_INQUIRY_MODE=database PLAYWRIGHT_BASE_URL=http://127.0.0.1:3411 node node_modules/@playwright/test/cli.js test tests/e2e/inquiry-modes.spec.ts
```

## 六、最值得复查的五个风险点

1. **A02 幂等键语义**：稳定键由 `reference` / `follow-up-<id>-<followUpAt>` 派生；改期会换键（有意为之），但接收端若按 key 去重，需确认其能处理同一咨询多次合法提醒。
2. **A04 原件目录**：默认落 `.local/media-originals`，生产必须显式设置 `MEDIA_ORIGINALS_DIR` 并纳入备份；否则“原件”只在本机。
3. **B03 的 `loading.tsx` 取舍**：移除它修好了无 JS 正文，但代价是慢导航时没有整页骨架；现由局部 pending 承担，复查时确认交互体感可接受。
4. **C06 覆盖率门禁**：只覆盖 16 个核心模块，且 `version-diff` 分支未达标；不要把“门禁通过”理解为全仓库覆盖。
5. **D02 部署方式回退文案**：7 条软件记录中有 3 条落“部署方式按项目确认”，对外前需业务确认实际部署形态。

## 七、是否具备进入人工发布评审的条件

**建议可以进入人工发布评审**，前提是外部条件项（D05 收录/爬虫、A06 异地备份、B06 真实 RUM、C03 多实例）在评审中作为“待上线观测”明确接受；未发现数据丢失、越权、覆盖、泄露、迁移破坏或核心流程失败。若评审要求上述外部项必须有实测数据，则应暂缓发布并先完成对应环境的验证。

---

本轮临时服务（`next start` :3411、静态预览 :3400）在交接前已停止；一次性测试库与临时密钥按 `.local/` 范围清理，脱敏证据、代码、测试与文档保留。
