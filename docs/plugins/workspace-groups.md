# workspace-groups 实现说明

面向维护者；用户文档见根目录 README，行为规格见 [`../spec/spec-0005-workspace-groups/README.md`](../spec/spec-0005-workspace-groups/README.md)。

## 组成

- `packages/workspace-groups/index.js`：Host 服务 `workspaceGroups`（`TypertRemoteService`），打开 storage domain `workspace_groups`，暴露 `state/createGroup/renameGroup/deleteGroup/moveWorkspace/reorderGroups`。
- `packages/workspace-groups/state.js`：纯状态操作与校验（名称、成员、顺序、清理），Host 与脚本测试共用。
- `packages/workspace-groups/client.js`：客户端 `workspaceGroups` 服务（`ctx.provide`）、`shell.overlay` 条目 `workspace-groups`（`order: 30`），负责侧栏 DOM 增强、菜单、对话框与拖拽。
- `packages/workspace-menu/client.js`：在已有右键菜单里可选显示「移动到分组」二级菜单（固定两项：新建分组 / 移出当前分组）。

## Host 契约

- 存储域 `workspace_groups`（版本 1）的 `global` 是 `{ groups: [{ id, name }], memberships: { [workspaceId]: groupId } }`，分组数组顺序就是显示顺序。域通过 storage-domain 的 JSON 后端持久化。
- 服务 `inject: ['storageDomain', 'workspaceRegistry']`；初始化时打开域，所有读写经同一串行队列，避免并发丢更新。
- 每次读写会按 `workspaceRegistry.list()` 清理已删除工作区的成员关系；分组保留。
- Remote 方法（单个 `request` 参数）：
  - `state({})` → 当前状态
  - `createGroup({ name, workspaceId? })` → 末尾追加分组，可选移入当前工作区
  - `renameGroup({ groupId, name })`
  - `deleteGroup({ groupId })` → 删除分组并清成员关系，不删工作区
  - `moveWorkspace({ workspaceId, groupId: string | null })` → `null` 为移出
  - `reorderGroups({ groupIds })` → 必须是当前全部分组 id 的排列
- 返回 `{ ok: true, value }` 或 `{ ok: false, error: { code, message } }`。Client 通过 `connection.rpc.call('/api', 'workspaceGroups/<method>', { args: { request } })` 调用，并兼容传输层再包一层 `{ ok, value }`。
- Remote 方法签名必须保持参数名 `request`；源码模式网关按方法参数名生成 wire 字段（见 `docs/reference/dsh-plugin-contracts.md`）。

## Client 服务

- 服务快照：`{ status, groups, memberships, dialog, lastError }`；`getSnapshot()` / `subscribe()`。
- 操作：`refresh`、`createGroup`、`renameGroup`、`deleteGroup`、`moveWorkspace`、`reorderGroups`、`openCreateDialog`、`openRenameDialog`、`openDeleteDialog`、`closeDialog`、`reportError`、`clearError`。
- 启动、连接重置、工作区集合变化时刷新 Host 状态；`workspace-menu` 通过 `ctx.get('workspaceGroups')` 可选接入，服务不存在时不显示分组入口。

## 侧栏增强

- 仅在宿主视图状态 `dsh.workspace.view.v5` 的 `groupBy === 'workspace'` 时启用；读不到时在普通工作区树存在的情况下回退为 `workspace`，并在会话内记住最近模式。`workspace-tree` / `flat` 下清除全部注入内容。
- 在 `[data-sidebar-list-area]` 内找 `[role="tree"]`：普通树与 class 含 `searchTree` 的搜索树分别处理；MutationObserver 监听侧栏变化，1 秒轮询兜底视图模式变化。
- 普通树：
- 工作区 section（宿主用 `HoverCard` 的 `span` 包裹项目行/会话行；section 内向下查找 `[data-row-key^="workspace:"]`，或含 session 行的宿主未分组段）写入 `data-wg-section` / `data-wg-owner` / `data-wg-workspace-id` 与 inline `order`。项目行重排查询同样在 section 内向下查找项目行。
- 树加 `data-wg-tree="workspace"` 并设为 flex column；分组标题是直接子节点（无 `data-row-key`，不干扰宿主动画），用 `data-wg-header` / `data-wg-group-id` 标记。
- 仅当至少存在一个自定义分组时才注入分组标题并接管侧栏分组/拖拽；没有任何分组时清除全部注入，侧栏保持宿主原样，不显示「未分组」标题。
- 有分组时每个分组一个标题（含空组）；「未分组」标题只在有未分组项目/段时出现。顺序由 `order` 控制：分组按 Host 顺序，组内按宿主 DOM 顺序；未分组在所有分组之后。
- 分组标题按显示顺序除第一个外设置 `data-wg-gap`，CSS `margin-top` 提供组间额外间距；未分组标题同样与上一组分隔。
- 分组标题前不显示额外分组图标，只保留折叠箭头；标题文字使用 `--dsw-alias-label-secondary`（宿主次要文字色，比主文字浅一档）；折叠箭头使用 `--dsw-alias-label-tertiary`。
- 分组标题行高为 `38px`（字号 14px、`line-height: 22px`），比普通项目行略高。
- 分组区域内的项目行与会话行通过覆盖 `--dsh-workspace-indent` 增加 `12px` 左缩进。
  - 折叠：点击/Enter/Space 切换，写入 `localStorage['dsh-workspace-groups:collapsed']`（`__ungrouped__` 表示未分组）；折叠组的所有 section 用 `data-wg-hidden` 隐藏。空组标题仍保留。
  - 标题右键菜单：新建分组（空组）、重命名、删除（确认对话框显示组内项目数）。
- 搜索树：
  - 结果行是会话级 `[role="treeitem"]`，没有 workspaceId；按 `[class*="searchResultWorkspace"]` 的工作区标签映射到工作区（标签来自最近一次普通树的标签缓存，失败时用 `useWorkspaces` 标题兜底；标题重复时按 DOM 中先出现的映射），再经成员关系归组。
- 没有任何自定义分组时不处理搜索树（保持宿主平铺结果）；有分组时只注入有命中结果的分组标题；命中分组临时展开（不读写折叠状态），无命中分组不出现；未分组仅在存在未分组命中时出现。搜索标题只展示，无折叠/编辑/拖拽。
  - 清空搜索后宿主恢复普通树，插件按本地折叠状态重新注入，从而恢复搜索前状态。

## 拖拽

- 仅在普通树工作区视图接管项目行 `dragstart`（document capture，阻断宿主处理器），设置 `application/x-dsh-workspace-id`；会话行拖拽不拦截。
- 项目拖到分组标题 → `moveWorkspace`；拖到「未分组」标题 → 移出；拖到另一个项目行 → 计算新的宿主项目顺序并调用 `ctx.workspaces.insertBefore`。内部用 `application/x-dsh-group-id` 处理分组标题拖动，按指针上下半区排序分组并调用 `reorderGroups`。
- 任何 drop 都会 `preventDefault` 并阻断宿主拖拽状态，避免同时触发宿主项目重排；拖拽结束、drop、卸载或切换视图时清理临时属性。

## 菜单集成（workspace-menu）

- `workspace-menu` 用 `ctx.get('workspaceGroups')` 可选发现分组服务。服务存在时在主菜单显示「移动到分组」；悬停/点击该项时展开固定两项的二级菜单，鼠标离开一级项及其子菜单后收起（子菜单嵌套在一级项 DOM 内，避免经过空隙时误收起）：「新建分组」调用 `openCreateDialog(workspaceId)`，「移出当前分组」调用 `moveWorkspace(workspaceId, null)`。二级菜单不列出已有分组，项目在分组间移动只走拖拽；项目未分组时「移出当前分组」禁用，服务未就绪时两项都禁用；失败交给 `reportError` 在分组插件 overlay 中显示 toast。
- 服务加载中/失败时子菜单显示状态并将新建分组禁用；服务不存在/分组插件关闭时，主菜单保持原有打开/收藏/重命名三项。

## 风险与限制

- 依赖宿主侧栏 DOM 结构、CSS Modules 类名含 `searchTree`/`projectText`/`title`/`searchResultWorkspace`、`data-row-key` 及 `dsh.workspace.view.v5`；宿主改版可能让分组标题消失、搜索映射失效或拖拽行为退回。
- `workspace-menu` 的「移动到分组」依赖另一个插件的客户端服务；两组插件需要一起启用，服务不存在时菜单降级但不报错。
- 搜索结果是会话级且无行 id，映射依赖工作区标签（宿主允许不同路径共享显示标题时仍有歧义风险）；当前版本按 DOM 标签缓存优先。
- 多标签页不做实时同步：当前页操作后由 Host 返回状态更新；其他标签页/页面重载时以 Host 读取为准。折叠状态按浏览器互不共享。
- 卸载插件不删除 Host 的 `workspace_groups` 域数据；重装后仍能看到原分组（需要在存储后端手动清理才会彻底移除）。
