# deepseek-peak 实现说明

面向维护者；用户文档见根目录 README，行为规格见 [`../spec/spec-0006-deepseek-peak/README.md`](../spec/spec-0006-deepseek-peak/README.md)。

## 触发与位置

- 注册 `conversation.composer.dock` 的 list 条目：`id: deepseek-peak`、`order: 2`；组件依赖 `sessionId`、`t` 与 `useDocumentPortal`。
- 宿主把这个 slot 的条目渲染在上下文指标之前。插件在根元素上设置 CSS `order: 1`；宿主 `ContextMeter` 默认 `order: 0`，所以视觉上状态项位于「上下文」指标右侧。`data-composer-dock` 是宿主该行的锚点。
- 只使用 slot 渲染，不修改其它插件的节点或 DOM。
- 状态项根节点带 `data-deepseek-peak="peak|offpeak"`，文字为「高峰」或「平峰」。

## 模型判断

- Client 注入 `modelDirectories`；在会话变化时调用 `directoryFor(sessionId)`，读取目录 `store` 的 `current` 并订阅更新。该值同时包含会话模型选择和目录默认模型，空白会话也能显示。
- provider id 或 model id 忽略大小写包含 `deepseek` 时显示；模型服务/目录不可用、`current` 为空或非 DeepSeek 时组件返回 `null`。
- 模型切换后目录 store 更新，状态项立即显示/隐藏，无需刷新。

## 时段判定

- 纯函数固定按 UTC+8 转换，不跟随系统时区；周一至周五且不在中国法定节假日表中时，09:00–12:00、14:00–18:00 为高峰；其余时间（含周末、法定节假日全天）为平峰。
- 内置 2026–2027 年中国法定节假日日期区间（2026 国办发明电〔2025〕7 号、2027 国办发明电〔2026〕10 号）。调休补班周末仍按周末算平峰；2028 年及以后目前只按周末/工作日判定，需要时补数据。
- 组件每 30 秒刷新当前时间；跨边界后文字、颜色与提示自动更新。
- 悬停/键盘聚焦显示当前时段范围；tooltip 通过 `useDocumentPortal()` 渲染到 document body，使用宿主 tooltip token，pointer-events 为 none；移出、失焦、滚动、缩放时关闭。
- 悬停/键盘聚焦同时显示当前模型在当前时段的价格：`输入·命中`、`输入·未命中`、`输出`，单位为 `元/百万 tokens`；tooltip 不显示模型名称、北京时间文案或高峰的节假日除外文案。
- 价格表内置 2026-12-18 官方数据：`deepseek-flash`（含 `deepseek-v4-flash`、`deepseek-v4-flash-vision-exp` 别名）与 `deepseek-v4-pro`；模型 id 不匹配时显示「价格未内置」。价格数据不联网更新。

## 样式

- 使用宿主统计 pill 的字号、行高、圆角和 padding；高峰文字 `--dsw-alias-state-error-primary`，平峰文字 `--dsw-alias-state-business-primary`。
- 不导入宿主 Client 包；图标为 `icon.svg`，只用于插件管理元数据，不显示在状态栏。

## 风险

- 依赖宿主 `conversation.composer.dock` 中 slot 内容先于 `ContextMeter`、且 `ContextMeter` 没有自定义 `order` 的布局事实；宿主改版可能让右侧定位失效（状态项仍会出现在 dock 中）。
- 依赖 `modelDirectories` Client 服务及 `directoryFor(sessionId).store` 内部形状；服务缺失时插件不会激活。
- 第三方 provider 上同名的 DeepSeek 模型也会命中；按名称匹配是已知取舍。
- 价格是离线内置的官方 API 参考价，不按当前 provider 的渠道价校验；第三方渠道或官方价格调整后可能不一致，需要更新插件数据。
- 2028 年及以后法定节假日未内置，官方节假日日期仍需每年更新。
