---
id: spec-0006
slug: deepseek-peak
title: DeepSeek 平峰/高峰状态
size: S
size_reason: 只新增一个纯 Client 插件，在已有输入框下方 composer dock 中显示状态文字；不改 Host、存储、公开 API 或配置，卸载即回滚。
status: G4
release: 0.1.0
owner: "@sutpc"
created: 2026-12-18
updated: 2026-12-18
---

# spec-0006 · DeepSeek 平峰/高峰状态

使用 DeepSeek 系模型时，在输入框下方状态栏（与轮次、上下文同一行）显示当前是高峰还是平峰；高峰红字、平峰蓝字，悬停显示该时段范围与当前模型价格（不显示模型名和北京时间文案），并放在「上下文」指标右侧。

## 范围

- 做：只在当前模型为 DeepSeek 系时显示；按 DeepSeek 官方北京时间口径判定高峰/平峰；内置 2026–2027 年中国法定节假日；显示状态文字、当前时段范围及当前模型当前时段的官方 API 价格；放在 composer.dock 中上下文指标的右侧。
- 不做：自定义时段设置、价格/费用估算、Host 存储或 Remote、非 DeepSeek 模型的时段提示、2028 年及以后法定节假日数据。

## Gate log

| Gate | 日期 | 结论 | 审批 | 证据 |
|---|---|---|---|---|
| G1 | 2026-12-18 | S：单 Client 装饰插件，新增 composer dock 状态项 | 自检 | 本文件、[01](01-requirement.md) |
| G2 | 2026-12-18 | 需求确认：按官方口径判定，内置 2026–2027 法定节假日；位置在上下文指标右侧 | 用户（对话选项） | [01](01-requirement.md) |
| G3 | — | S 级 N/A | — | [03](03-decision.md) |
| G4 | 2026-12-18 | 实现与自测完成，待 G5 实机验收 | 自检 | [04](04-task.md)、[05](05-acceptance.md) |
| G5 | — | 待验收 | 待人工 | [05](05-acceptance.md) |
| G6 | — | S 级 N/A | — | [06](06-release.md) |

需求修订（2026-12-18，用户对话）：hover 时还要显示当前时段的价格。

## 文档

- [01 需求](01-requirement.md)
- [02 方案](02-plan.md)
- [03 决策](03-decision.md)
- [04 任务](04-task.md)
- [05 验收](05-acceptance.md)
- [06 上线](06-release.md)
