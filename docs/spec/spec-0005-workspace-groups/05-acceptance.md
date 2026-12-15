---
id: spec-0005
updated: 2026-12-15
---

# 验收

## 环境

- DSH 桌面版，profile `desktop`，Windows（待实现后核对运行版本）。
- 新包：`@local/dsh-workspace-groups` 0.1.0（待安装）。

## 证据

- 尚未实现；G3 方案确认后按 [04-task](04-task.md) 执行并在此记录命令输出与实机结果。
- 结构检查计划：`npm run check`、`npm run docs:check`、`node --check`。
- 纯逻辑断言、模块/服务冒烟、HMR 与 slot 注册证据待补。
- 实机验收重点：创建/移动/移出/删除确认、项目拖拽到组/未分组、分组拖拽排序、空组保留、折叠刷新保持、搜索分组展开与恢复、按工作区树/单列表不受影响、重启/换浏览器 Host 持久化。

## 结论

待实现与验收；当前不宣称通过。
