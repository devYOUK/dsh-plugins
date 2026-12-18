---
id: spec-0006
updated: 2026-12-18
---

# 任务

- [x] 创建 `packages/deepseek-peak`：manifest、Host stub、patch、locale、icon、Client 模块
- [x] 实现模型检测（`modelDirectories` 目录 store，DeepSeek provider/model 命中）
- [x] 实现北京时间高峰/平峰纯函数与 2026–2027 法定节假日表
- [x] 实现状态文字（高峰红、平峰蓝）和悬停/聚焦时间段提示
- [x] 通过 CSS order 放到上下文指标右侧，并跟随宿主主题 token
- [x] 增加 `npm run test:deepseek-peak` 断言与接线测试
- [x] 更新根 README、开发文档、参考文档与 spec 索引
- [x] 安装 bundle，确认 Host 行和 Client slot active
- [x] hover 显示当前模型当前时段的官方 API 价格（flash / v4-pro，未知模型提示未内置）
- [x] 精简 tooltip：不显示模型名称和北京时间文案
- [x] 高峰文案去掉「节假日除外」
- [ ] G5：用户实机验收并回写 `05-acceptance.md`、Gate log 与 README
