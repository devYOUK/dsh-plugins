---
id: spec-0006
updated: 2026-12-18
---

# 验收

## 环境

- DSH 桌面版 0.3.0-rc.2，profile `desktop`，Windows。
- 新包：`@local/dsh-deepseek-peak` 0.1.0（已链接安装）。

## 证据

- 纯逻辑与接线测试：`npm run test:deepseek-peak` 通过（时段边界、周末、2026–2027 节假日、补班周末、DeepSeek 模型判断、flash/v4-pro 价格映射；模块 id/inject/slot 注册/字典）。
- 结构检查：`npm run check` → `5 package(s) checked`。
- 安装与激活：`plugin_manager install_bundle` 返回 `application: applied`；`conversation.composer.dock` 中 `deepseek-peak`（`order: 2`）active；Host 配置目录中 `include:deepseek-peak` 存在。
- 客户端热替换：临时把 slot order 从 2 改为 3 后 inspect 读到 `order: 3`，随后已改回 2。
- 文档：`npm run docs:check` → `checked specs=6 references=2 adrs=2 links=112 errors=0 warnings=0`。
- 尚未实机验证：浏览器中状态文字是否出现、右侧位置、颜色、悬停提示、模型切换与跨时段自动刷新；无浏览器控制。
- 价格提示尚未实机验证：hover 时当前模型当前时段的价格、切换模型后的价格变化；tooltip 不显示模型名称、北京时间文案或高峰的节假日除外文案。

## 结论

G4：实现与自测完成，待用户实机验收；当前不宣称 `released`。
