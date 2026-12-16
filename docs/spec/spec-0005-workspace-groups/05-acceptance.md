---
id: spec-0005
updated: 2026-12-16
---

# 验收

## 环境

- DSH 桌面版 0.3.0-rc.2，profile `desktop`，Windows。
- 新包：`@local/dsh-workspace-groups` 0.1.0（已链接安装）；`@local/dsh-workspace-menu` 0.1.0（客户端 HMR 更新）。

## 证据

- 纯逻辑测试：`npm run test:workspace-groups` 通过（9 条状态断言 + 客户端接线测试：模块 factory/inject、`shell.overlay` 注册、`workspaceGroups` 服务提供、create/rename/move/reorder/delete RPC 流）。
- 语法检查：`node --check`（state.js、index.js、client.js、workspace-menu/client.js）通过；`npm run check` → `4 package(s) checked`。
- 安装与激活：`plugin_manager install_bundle` 首次 Host 激活报 `cannot get property "storageDomain" without inject`；为服务补 `static inject` 后 `set_plugin` 返回 `application: applied`，`list_plugins` 中 `include:workspace-groups` 为 `fiberPhase: active`。
- 客户端注册：`shell.overlay` 中 `workspace-groups`（`order: 30`）active；HMR 探针把 order 从 30 改到 31、把 `workspace-menu` 从 20 改到 21，inspect 读到新值后已改回。
- 文档：`npm run docs:check` → `checked specs=5 references=2 adrs=2 links=96 errors=0 warnings=0`。
- 自动验证边界：Host RPC 真实写入/读取、存储域文件落地、页面级交互与重启后持久化未做自动化；客户端接线测试用的是模拟 Host RPC（纯逻辑与 client wiring 已覆盖）。上述行为由用户实机使用确认。
- 用户验收：2026-12-16 用户明确回复「分组功能我认可」。

## 用户验收与修复记录

- 验收期间，用户实机使用发现的问题均已修复：无分组时误显示「未分组」、宿主 `HoverCard` 包裹导致工作区归属识别失败、二级菜单项目与悬停行为、分组间距、标题颜色、标题图标、标题行高、组内左缩进。
- 用户未逐项提供操作回执的验收项（例如重启/换浏览器后的持久化、非目标视图回归）以「分组功能我认可」的整体验收为准；未做浏览器自动化。

## 结论

G5 通过：用户认可分组功能。实现、自测和验收期间修复均已完成；spec-0005 进入 `released`（0.1.0，本地 profile 链接安装）。
