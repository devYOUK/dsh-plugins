---
id: spec-0006
updated: 2026-12-18
---

# 决策

| # | 决策 | 备选 | 结论 | 理由 |
|---|---|---|---|---|
| D1 | 状态项放在 `conversation.composer.dock`，并用根元素 CSS `order: 1` 排在上下文指标右侧 | 使用 `conversation.input.dock` 或反向排序其他 dock 项 | 采用现有 dock 加局部 CSS order | 宿主把上下文指标渲染在 dock slot 之后；order 可让本插件落在其右侧，不修改其他插件节点 |
| D2 | 从 `modelDirectories` 的会话目录 store 读取 `current` | 只读 `useProjection('modelSelection')` | 使用目录 store | 目录 store 同时包含 Session 选择和目录默认模型；投影在空白会话上可能为空 |
| D3 | 固定北京时间 UTC+8 与官方时段口径；内置 2026–2027 法定节假日 | 跟随系统时区；按用户自定义 | 固定官方口径，不提供设置 | 官方价格页明确规定北京时间与节假日例外；S 级先保持无配置 |
| D4 | 自绘 portal tooltip，使用宿主 tooltip 设计 token | 原生 `title`；引入宿主 primitives | 自绘 tooltip | 不导入宿主 Client 包；portal 避免 composer 容器裁切；保持与宿主悬停提示一致 |
| D5 | 按 provider id 或 model id 包含 `deepseek` 判断 | 只按 provider 白名单或只按模型名 | 两个字段任一命中即显示 | 兼容 DeepSeek 账号、API key 和第三方同名模型；第三方同名模型可能被点亮，属于已知取舍 |
| D6 | hover 中显示当前模型当前时段的官方 API 价格 | 显示全部模型价目；不显示价格；联网抓价格 | 内置 deepseek-flash / deepseek-v4-pro 价目并只显示当前模型价格，不显示模型名和北京时间文案 | 与状态项语义一致；无网络、无新增依赖；未知模型明确提示未内置。价格为 2026-12-18 官方 API 参考价，不自动刷新 |
