---
id: spec-0005
updated: 2026-12-15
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
- 尚未验证：Host RPC 真实写入/读取、存储域文件落地、宿主页面上的分组标题/菜单/对话框/拖拽/搜索分组与重启后持久化；当前无浏览器控制，客户端接线测试用的是模拟 Host RPC（纯逻辑与 client wiring 已覆盖）。

## 待 G5 实机验收

- 没有任何自定义分组时不显示分组标题和「未分组」标题，侧栏保持宿主原样。
- 从第二个分组标题开始，与上一组之间有明显更大的间距；未分组标题也与上一组分隔。
- 分组标题文字颜色比宿主主文字浅一档。
- 分组标题前只有折叠箭头，没有额外文件夹图标。
- 分组标题行高比普通项目行略高。
- 分组区域内项目行/会话行相对宿主普通视图多出左缩进。
- 「移动到分组」二级菜单固定只有「新建分组」「移出当前分组」两项；悬停「移动到分组」时展开、移出后收起；新建分组/移出当前分组、删除确认、空分组保留。
- 项目拖到分组标题与未分组标题、分组标题拖拽排序、项目排序保留。
- 分组标题折叠刷新保持、搜索分组展开与清空后恢复。
- 工作区树/单列表不受影响；重启/换浏览器后 Host 数据仍在。

## 结论

G4：实现与自测完成，待用户实机验收；当前不宣称 `released`。
