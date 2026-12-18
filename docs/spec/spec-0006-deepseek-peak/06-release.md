---
id: spec-0006
updated: 2026-12-18
---

# 上线

## 上线增量

- 新增 `@local/dsh-deepseek-peak` bundle：仅在 DeepSeek 模型下的 composer 状态栏显示高峰/闲时文字，悬停显示时段范围与当前模型当前时段官方 API 价格。

## 验证

- 安装并启用 bundle 后刷新 Web GUI，状态栏显示状态文字；切换 DeepSeek/非 DeepSeek 模型时显示/隐藏；悬停显示时间范围。
- 与轮次、上下文指标同一行时，状态文字位于上下文指标右侧。

## 回滚

- 停用或卸载 `@local/dsh-deepseek-peak`；不写 Host 数据、localStorage 或 profile 配置，无残留数据。
- 其他插件和宿主模型选择不受影响。

## 发布与部署

- 实际版本：0.1.0；2026-12-18 已链接安装到本地 profile 并启用。
- 当前未 `released`：等待 G5 用户验收。
- 部署事实见 `docs/deploy/`（如有），本文件不记录主机或绝对路径。
