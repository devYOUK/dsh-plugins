---
id: spec-0005
updated: 2026-12-16
---

# 方案

## 实现方案

### 1. Host：分组存储与 Remote 服务

- 新包 `packages/workspace-groups` 的 `index.js` 提供 `WorkspaceGroupsService`（`TypertRemoteService`，命名空间 `workspaceGroups`），`inject: ['storageDomain', 'workspaceRegistry']`。
- 用 `defineDomain` 声明存储域 `workspace_groups`（版本 1）：`global` 保存完整状态 `{ groups: [{ id, name }], memberships: { [workspaceId]: groupId } }`，无表。`initial` 为空。分组数组顺序就是分组显示顺序。
- 服务初始化时打开存储域并挂到 `ctx.effect` 的清理；关闭时释放域。所有读取/修改经同一个串行队列，避免并发写丢更新。
- Remote 方法（每个方法接收一个 request 对象，返回 `{ ok: true, value }` 或 `{ ok: false, error: { code, message } }`）：
  - `state({})`：清理后返回 `{ groups, memberships }`。
  - `createGroup({ name, workspaceId? })`：校验名称；生成新分组 id 追加末尾；有 `workspaceId` 时同时写入成员关系。
  - `renameGroup({ groupId, name })`：校验并改名。
  - `deleteGroup({ groupId })`：删除分组并清掉指向它的成员关系。
  - `moveWorkspace({ workspaceId, groupId })`：`groupId` 为 `null` 表示移出；只保留一条成员关系。
  - `reorderGroups({ groupIds })`：必须是当前全部分组 id 的一个排列，否则拒绝。
- 每次读取/修改前用 `workspaceRegistry.list()` 校验工作区仍存在，清理失效的成员关系；分组保留。
- 分组名 `trim()` 后不能为空；成员计算以每次调用时的最新状态为准，不信任客户端缓存。
- 服务的 Remote 方法使用与 `git-branch-pill` 相同的协议标记（plain JS 原型上的 `remote-methods` 属性）。

### 2. Client：服务与 RPC

- Client 在 apply 中提供 `ctx.provide('workspaceGroups', service)`，供自身 UI 与 `workspace-menu` 可选使用。
- 服务维护 `{ status: 'loading' | 'ready' | 'error', groups, memberships, dialog, lastError }` 快照，提供 `getSnapshot()` / `subscribe()`。
- 启动时通过 `connection.rpc.call('/api', 'workspaceGroups/state', ...)` 拉取状态；所有修改调用对应 Remote 方法，成功后用返回值更新快照，失败保留旧状态并记录错误。
- 对话框请求（`openCreateDialog(workspaceId?)`、`openRenameDialog(groupId)`、`openDeleteDialog(groupId)`）也经服务快照传递，由分组插件的 UI 渲染；`workspace-menu` 二级菜单的「新建分组」只负责调用 `openCreateDialog(workspaceId)`。
- `workspace-menu` 通过 `ctx.get('workspaceGroups')` 可选读取服务；服务不存在时菜单保持原有三项，不显示分组入口。

### 3. 侧栏 DOM 增强

- 注册一个不可见的 `shell.overlay` 条目（如 `id: workspace-groups`），组件使用 slot 标准 props 的 `useWorkspaces`（以及搜索标签匹配需要的快照），渲染分组对话框、右键菜单、toast 与一个 `<style>` 元素。
- 视图模式：读取宿主持久化视图状态 `dsh.workspace.view.v5` 的 `groupBy`。只有 `groupBy === 'workspace'` 时启用分组增强；否则移除所有注入标题/属性和拖拽监听效果。
- 在 `[data-sidebar-list-area]` 上挂 `MutationObserver`（rAF 合并），每次宿主重渲染后重新同步：
- 找到侧栏的 `[role="tree"]`（工作区视图的树），确认顶层存在工作区分组 section。宿主用 `HoverCard` 的 `span` 包裹项目行和会话行，所以 section 内要向下查找 `[data-row-key^="workspace:"]` / `[data-row-key^="session:"]`，不能只看直接子节点。
  - 给工作区 section 写 `data-wg-section` / `data-wg-group`，用 CSS `order` 排列：分组 headers 和 sections 按 "分组序号 × 步长 + 组内宿主顺序" 排序；空分组只有标题；未分组区域最后。
- 仅当至少存在一个自定义分组时注入分组标题（直接子元素，不用 `data-row-key` 以免干扰宿主动画）；没有任何分组时清除全部注入、保持宿主侧栏原样。标题只含折叠箭头与名称，不显示额外分组图标；使用插件自有 `data-wg-*` 属性和样式，颜色只用主题 token。
- 分组标题按显示顺序除第一个外设置 `data-wg-gap="1"`，用 CSS `margin-top` 拉开组间距；有分组时的未分组标题同样与上一组分隔。
- 分组标题文字使用 `--dsw-alias-label-secondary`，折叠箭头使用 `--dsw-alias-label-tertiary`，颜色随主题自适应。
- 分组标题行高 38px（字号 14px，`line-height: 22px`）。
- 分组区域内的项目行/会话行通过覆盖 `--dsh-workspace-indent` 增加左缩进（宿主该查看模式下基础缩进为 0）。
  - 折叠：点击标题切换当前浏览器的 `collapsedGroups`（`localStorage` 键 `dsh-workspace-groups:collapsed`，对象 `group id → true`）；折叠的组给所有 member section 加 `hidden` 属性，标题保留。未分组标题同用此机制（键为 `__ungrouped__`）。
- 未分组标题：只有在存在自定义分组且存在未分组项目/未归属 section 时显示在所有分组之后；否则不插入。
  - 宿主重建 section/标题后由观察器补齐；卸载插件或切换视图时移除全部注入节点与属性。
- 分组标题交互：点击箭头/标题行折叠；标题整行 `draggable` 调整分组顺序；右键打开分组菜单；悬停/拖拽时只改插件自有样式，不覆盖宿主行样式。
- 分组标题右键菜单（插件自绘，主题 token）：新建分组…、重命名…、删除…。对话框：名称输入（打开时聚焦并全选一次，输入中不再重选）、空白禁用、失败提示；删除有确认弹窗（显示组内项目数，删除后项目回未分组）。

### 4. 搜索态分组

- 搜索激活时宿主把树替换为 `[role="tree"]` 的搜索结果列表（class 含 `searchTree`），结果为会话行，没有 workspaceId/data-row-key。
- 分组插件同步搜索结果：
  - 用工作区标题把结果行的 workspace 标签映射到 workspace → 所属分组；标签优先来自最近一次普通树的标签缓存（默认工作区名称也随之缓存），失败时用 `useWorkspaces` 标题兜底；标题重复时取先出现的映射。没有 workspace 归属的结果算未分组，映射不到的兜底归未分组。
- 没有任何自定义分组时不处理搜索树（保持宿主平铺结果）；有分组时按分组插入标题（只在有命中结果的分组出现，无命中分组隐藏）；命中组全部展开，不读写本地折叠状态；「未分组」标题仅在有未分组命中时出现。
  - 文件夹内的结果保持宿主返回顺序；分组顺序按分组顺序。
  - 清空搜索后宿主恢复工作区树，插件按本地折叠状态重新注入标题，等价于恢复搜索前状态。
- 搜索态标题只作展示与拖拽目标以外的分组标记（不折叠、不进右键编辑；拖拽也不在搜索态改变分组，由宿主结果交互）。

### 5. 拖拽

- 仅在工作区视图且分组功能启用时，插件接管项目行拖拽：
  - 捕获 `dragstart`：命中 `[data-row-key^="workspace:"]` 时阻止宿主自己的项目拖拽处理，设置插件自定义 MIME（如 `application/x-dsh-workspace-id`）与 workspaceId；不拦截会话行拖拽。
  - 放置目标：分组标题（加入该组）、未分组标题（移出分组）、工作区 section/项目行（保持宿主项目排序：调用宿主 `workspaces.insertBefore` 或 workspace Remote `insertBefore`）。
  - `dragover` 校验 MIME 并 `preventDefault`，显示放置高亮；`drop` 调服务后清理状态。
- 分组标题拖拽：设置自定义 MIME（`application/x-dsh-group-id`），在其它分组标题上按指针上下半区计算 before/after，drop 调 `reorderGroups`；有可见插入指示。空/非空分组都可作为目标。
- 拖拽状态只存在内存，页面重载/切视图时清理；不使用宿主 `data-row-key` 作为插件拖拽目标的唯一依据。

### 6. 菜单集成（workspace-menu）

- `workspace-menu` 的右键菜单追加「移动到分组」二级菜单（仅在服务可用时），固定只有两项：
  - 「新建分组」→ `workspaceGroups.openCreateDialog(workspaceId)`（创建分组并移入当前项目）；
  - 「移出当前分组」→ `workspaceGroups.moveWorkspace(workspaceId, null)`（回到未分组；当前项目未分组时禁用，服务未就绪时两项均禁用）。
- 子菜单不列出已有分组；项目在分组之间的移动只能靠拖拽。子菜单在该一级项 hover（或点击）时展开，鼠标离开一级项及其子菜单后收起；子菜单作为该项的 DOM 子节点，避免指针移向子菜单时被误收起。子菜单在打开时读取服务快照；点击后关闭主菜单。失败用分组插件 overlay 的 toast，不预先假装成功。
- 菜单本地化字符串补充 zh/en；`workspace-menu` 自身不硬注入新服务，关闭分组插件时保持原行为。

### 7. 错误与加载

- 客户端服务 `loading/error` 时二级菜单两项禁用；错误在分组界面/overlay 显示，操作失败保留原状态。
- Host 不可用、存储域打开失败、写入被拒都返回错误码并让客户端提示；不吞掉异常。
- 多个浏览器标签页不做实时推送；当前页通过自身写入更新。刷新页面/重启 DSH 后从 Host 读取最新状态。

## 接口与数据

- 新包：`@local/dsh-workspace-groups`，目录 `packages/workspace-groups`。
- Host Remote：命名空间 `workspaceGroups`，方法 `state / createGroup / renameGroup / deleteGroup / moveWorkspace / reorderGroups`。
- 存储域：`workspace_groups`（版本 1）；`global` 结构 `{ groups, memberships }`；`groups` 为有序数组，`memberships` 为 workspaceId → groupId。
- Client 服务：`workspaceGroups`（`ctx.provide`），快照与订阅 API 见方案；UI 对话框请求经快照传递。
- 侧栏 DOM 契约：`[data-sidebar-list-area]`、`[role="tree"]`、顶层工作区 section、`[data-row-key^="workspace:"]`、搜索结果行 `[role="treeitem"]` 与其 workspace 标签。
- 视图状态：宿主本地存储 `dsh.workspace.view.v5` 的 `groupBy`（值 `workspace` / `workspace-tree` / `flat`）。
- 浏览器本地：`dsh-workspace-groups:collapsed`（分组/未分组标题折叠）。
- 协议调用：使用 `connection.rpc.call('/api', 'workspaceGroups/<method>', { args: { request } })`，结果解析兼容 `{ ok, value }` 包装（沿用 git-branch-pill 的方式）。

## 测试与验证

- 结构：`npm run check`、`npm run docs:check`、`node --check` 新包入口与客户端。
- 纯逻辑断言：分组名 trim/空名校验、成员关系清理、`reorderGroups` 排列校验、搜索标签映射、折叠状态读写（临时脚本/仓库 `scripts/`）。
- 模块与实例：factory 注册、client service 提供/订阅、`shell.overlay` 注册 active；HMR 后 slot 仍 active。
- 实机验收（无浏览器控制时如实报告未验证）：创建/移动/移出/删除确认、拖拽项目到组与未分组、拖拽分组排序、空组保留、折叠持久化、搜索分组展开与恢复、两种非目标视图不变、重启/换浏览器 Host 持久化。
