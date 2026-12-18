---
id: spec-0007
slug: discover-plugin-index
title: 通过发现页安装（插件索引）
size: M
size_reason: 新增根目录静态插件索引、生成/校验脚本和文档；不改插件运行时、Host API、存储或 profile，影响仓库发布流程，决策局部且可 revert，按 M 级过门禁。
status: G4
release: 0.1.0
owner: "@sutpc"
created: 2026-12-18
updated: 2026-12-18
---

# spec-0007 · 通过发现页安装（插件索引）

在仓库根目录提供 DSH 插件索引（format 1），让「插件 → 发现」可以添加本仓库为索引源，浏览并安装 5 个插件，而不必先克隆仓库再填本地绝对路径。

## 范围

- 做：根目录 `index.json`（5 个插件、当前 0.1.0 版本、本地化标题/描述、内联图标、Git 提交来源）；`scripts/plugin-index.mjs` 的生成与校验；`package.json` 的 `index:build` / `index:check` 和 `check` 串联；README/开发文档/宿主契约参考更新。
- 不做：发布 npm、启用 GitHub Pages 或 GitHub Actions、维护历史版本列表、修改插件运行时或包版本、为 Discover 条目新增 package README/详细介绍文档。

## Gate log

| Gate | 日期 | 结论 | 审批 | 证据 |
|---|---|---|---|---|
| G1 | 2026-12-18 | M：新增静态索引 + 生成/校验脚本 + 文档，不改插件运行时 | 自检 | 本文件、[01](01-requirement.md) |
| G2 | 2026-12-18 | 需求确认：仓库支持通过发现页安装 5 个插件 | 用户（对话） | [01](01-requirement.md) |
| G3 | 2026-12-18 | 方案确认：根 `index.json`、Git 索引源、图标内联、版本固定到包提交 | 用户（对话，确认方案） | [02](02-plan.md)、[03](03-decision.md) |
| G4 | 2026-12-18 | 实现与自检完成，待 G5 实机验收 | 自检 | [04](04-task.md)、[05](05-acceptance.md) |
| G5 | — | 待发现页实机验收 | 待人工 | [05](05-acceptance.md) |
| G6 | 2026-12-18 | 索引已推送 `origin/main`，raw 地址 HTTP 200 且与仓库一致；待 G5 验收后置 `released` | 自检 | [06](06-release.md) |

## 文档

- [01 需求](01-requirement.md)
- [02 方案](02-plan.md)
- [03 决策](03-decision.md)
- [04 任务](04-task.md)
- [05 验收](05-acceptance.md)
- [06 上线](06-release.md)
