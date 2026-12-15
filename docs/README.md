# 文档索引与维护说明

本目录同时保存**当前规范**和**历史交接/审计**。代码、部署命令和当前后台行为以“当前规范”为准；历史文档保留当时的验证范围与问题来源，不回写成现状。

最后核对：2026-12-11，代码基线 `87f4d6c` 加当前未提交改动（首页轮播 CMS、学校选型入口与分析事件）。

## 当前规范

| 文档 | 用途 | 更新时机 |
| --- | --- | --- |
| [../README.md](../README.md) | 项目定位、技术栈、功能、目录、快速开始、验证命令 | 技术栈、主要功能、命令变化时 |
| [deployment.md](deployment.md) | 环境变量、迁移、构建、通知、定时发布、SEO、健康检查、备份、上线清单 | 部署方式、迁移、运维能力变化时 |
| [admin-editing.md](admin-editing.md) | 当前后台四分区导航、发布规则、产品/内容/咨询/审核操作 | 后台导航、角色、发布流程变化时 |
| [i18n.md](i18n.md) | 中英文路由、文案分层、翻译流程、术语 | 路由、内容层结构、术语变化时 |
| [product-parameter-review.md](product-parameter-review.md) | 35 款产品公开参数来源、边界与待确认项 | 产品参数或证据变化时 |
| [admin-v2-handover.md](admin-v2-handover.md) | 后台 V2 的页面、文件、验证、限制 | 后台 V2 重大调整时 |
| [school-food-safety.md](school-food-safety.md) | 校园食安专题的结构、来源、边界、入口与素材 | 学校产品/页面/素材变化时 |

## 历史记录（保留，不代表当前界面/数字）

| 文档 | 阶段 |
| --- | --- |
| [first-batch-handover.md](first-batch-handover.md) | 2026-12-04 咨询链路、公开信息、首屏与产品图 |
| [second-batch-handover.md](second-batch-handover.md) | 2026-12-04 编辑/审核/预览/版本/回收站 |
| [third-batch-handover.md](third-batch-handover.md) | 2026-12-06 SEO、线索、统计、定时发布、知识库、AI、审计 |
| [quality-upgrade-handover.md](quality-upgrade-handover.md) | 2026-12-07 四批质量升级总交接 |
| [admin-ui-audit.md](admin-ui-audit.md) | 后台 V2 前的 UI 审计 |
| [ui-ux-audit-2026-12-09.md](ui-ux-audit-2026-12-09.md) | 2026-12-09 官网/后台 32 项 UI/UX 审计 |
| [product-review-2026-09-28.md](product-review-2026-09-28.md) | 2026-09-28 产品、功能与安全审查 |
| [product-fixes-2026-09-28.md](product-fixes-2026-09-28.md) | 2026-09-28 对应修复记录 |

## 维护规则

1. 先改代码，再改当前规范；不要用文档承诺尚未实现的能力。
2. 当前文档描述“现在怎么做”，历史文档描述“当时发现了什么、做了什么”；不要把历史数字改成当前数字。
3. 新增能力至少更新：`README.md`（功能/命令）、`deployment.md`（环境/迁移/运维）、相关操作手册。
4. 截图放在被忽略的 `.local/`，不要把临时验证产物、密钥、客户联系方式提交到仓库。
5. 文档中的链接使用仓库相对路径；命令在 Windows PowerShell 与类 Unix shell 均可理解，必要时分别标注。
