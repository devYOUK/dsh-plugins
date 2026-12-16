---
id: spec-0004
updated: 2026-12-16
---

# 验收

## 环境

- DSH 桌面版，profile `desktop`，Windows。
- 包：`packages/workspace-menu` 0.1.0（profile 链接）。

## 证据

- 模块冒烟测试：factory 注册、`inject` 列表、`apply` 注册到 `shell.overlay#workspace-menu` 通过。
- `shell.overlay` 中 `workspace-menu` 注册 active；把 `order` 20→21 后 inspect 立即读到 21，确认客户端热替换生效（已改回 20）。
- `npm run check`、S2D 文档检查通过。
- 用户后续提出「收藏」「名称加粗」改进，说明菜单已在使用。

## 结论

通过。右键弹出、菜单项点击、Explorer 打开、重命名对话框与收藏染色未做端到端自动化验证，依赖用户实机使用。2026-11-13 用户明确认可全部 spec 验收通过。

## 2026-11-16 修复

- 现象：重命名弹窗里每敲一个键，输入框都会全选，下一次输入覆盖整段文本。
- 原因：focus/select 的 `useEffect` 依赖整个 `rename` 对象，`onChange` 更新 value 会重跑 effect 并再次 `select()`。
- 修复：用 `renameOpen`（是否打开）作为依赖，只在弹窗打开时聚焦并全选一次；输入过程中不再触发。
- 验证：`node --check` 与 `npm run check` 通过；客户端模块热替换后注册仍 active，实机输入待用户确认。

## 2026-12-16 修复：打开工作区失败

- 现象：右键「用文件资源管理器打开」失败。
- 原因：DSH 将原生桌面文件操作从 `session` 命名空间迁到 `desktopFiles`；旧 `session/openWorkspacePath` 已不再提供。
- 修复：客户端改为 `ctx.remote.desktopFiles.open({ path: workspace.path })`，inject 改为 `remote.desktopFiles`。
- 验证：`node --check`、`npm run check`、`docs:check` 通过；客户端热替换后 slot 仍 active。
- 用户确认：2026-12-16 用户回复「OK，我确认成功了」，右键「用文件资源管理器打开」实机通过。
