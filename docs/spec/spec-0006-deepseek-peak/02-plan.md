---
id: spec-0006
updated: 2026-12-18
---

# 方案

## 实现方案

1. 新建 `packages/deepseek-peak`：`index.js` Host stub、`client.js`、`package.json`、`cordis.patch.yml`、`locale/`、`icon.svg`。
2. Client 插件注册 `conversation.composer.dock` 的 list 条目，id 为 `deepseek-peak`，order 为 `2`；通过 `ctx.slots.inject` 注册。
3. 模型判断：通过 `ctx.get('modelDirectories').directoryFor(sessionId).store` 读取 `current`，它包含 Session 的模型选择和目录默认模型。当前选择或模型的 provider/model id 命中 `deepseek` 时显示。订阅 store，模型切换后立即更新；模型服务不存在或目录读取失败时隐藏。
4. 时段判断：纯函数把时间转换为北京时间（固定 UTC+8），按周一至周五、法定节假日表、两个高峰窗口判断。内置 2026–2027 年节假日日期区间。
5. 定时刷新：组件每 30 秒更新当前时间，跨过时段边界后切换显示。
6. UI：状态项使用与宿主统计 pill 相同的字号、行高和胶囊边界，只覆盖前景色（高峰 `--dsw-alias-state-error-primary`，平峰 `--dsw-alias-state-business-primary`）。宿主在 `.dock` 中把 slot 内容渲染在上下文指标之前；状态项根元素设置 CSS `order: 1`，上下文指标默认 `order: 0`，从而视觉上位于其右侧。
7. 悬停提示：自绘 tooltip，使用 `useDocumentPortal()` 渲染到 document body，样式复用宿主 tooltip token（`--dsw-alias-tooltip-bg`、`--dsw-alias-tooltip-label`），在 hover 和键盘聚焦时显示当前时段范围及当前模型价格；移出、失焦、滚动或窗口缩放时关闭。文案不显示模型名、北京时间或高峰的节假日除外说明。
8. 价格：内置 2026-12-18 官方 API 价目（元/百万 tokens），按模型 id 映射 `deepseek-flash`（含 `deepseek-v4-flash`、`deepseek-v4-flash-vision-exp` 别名）与 `deepseek-v4-pro`；当前时段取对应 peak/offpeak 三行价格（缓存命中输入、缓存未命中输入、输出）；未知模型显示价格未内置。价格不联网刷新。
9. 国际化：在 Client 注册 locale 字典，slot 注册带 `locale` 让宿主在语言切换后刷新；插件元数据使用 `locale/*.json`。

## 接口与数据

- Slot：`conversation.composer.dock`（list、session 作用域）。
- Client service：`modelDirectories`（由 `@deepseek-ai/dsh-client-ui-model-selection` 提供），读取 `directoryFor(sessionId).store.getSnapshot().current`。
- 无新增 Host service、Remote、Config、storage、localStorage。
- 新包：`@local/dsh-deepseek-peak` 0.1.0；插件 row id：`deepseek-peak`。
- 时段规则：北京时间周一至周五（不含中国法定节假日）09:00–12:00、14:00–18:00 为高峰；其余时间平峰。内置 2026–2027 年法定节假日；其他年份只按周末判定。
- 颜色 token：高峰 `--dsw-alias-state-error-primary`，平峰 `--dsw-alias-state-business-primary`。
- 价格数据：`deepseek-flash` 高峰 0.04/2/8、平峰 0.02/1/4；`deepseek-v4-pro` 高峰 0.30/9.0/27.0、平峰 0.15/4.5/13.5（单位：元/百万 tokens，输入缓存命中/输入缓存未命中/输出；来源见 2026-12-18 官方价格页）。

## 测试与验证

- 结构检查：`npm run check`、`npm run docs:check`。
- 行为断言：`npm run test:deepseek-peak`，覆盖高峰/平峰边界、周末、2026–2027 节假日、补班周末、DeepSeek 模型判断和模型价格映射。
- 模块接线：验证 factory id、inject 列表（`slots`、`locale`、`modelDirectories`）、slot 注册 id/order、locale 注册和插件 apply。
- 实机验证：安装 bundle 后刷新页面，观察状态栏位置、颜色、模型切换、悬停提示和跨时段刷新；无浏览器控制时如实记录未验证项。
