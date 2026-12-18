---
owner: "@sutpc"
last_verified: 2026-12-18
review_interval_days: 90
source:
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh-client-ui-workspace/lib/client.js"
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh-client-ui-settings/lib/client.js"
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh-api-remotes/lib/*"
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh-storage-domain/lib/index.js"
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh-api-gateway/lib/index.js"
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh-typert-protocol/lib/index.js"
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh-client-ui-model-selection/src/client/directory.ts"
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh-client-ui-conversation/src/client/skeleton/InputBar.module.css"
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh-client-ui-conversation/src/client/skeleton/ContextMeter.tsx"
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh-plugin-market-index/lib/index.js"
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh-plugin-market/lib/index.js"
  - "app.asar/dsh/node_modules/@deepseek-ai/dsh/docs/user/guide/plugin-market.zh.md"
  - "DSH 内置升级指南：Migrate native desktop file actions（session → desktopFiles）"
  - "DeepSeek API 文档：模型 & 价格（2026-12-18 核对）"
  - "cordis_inspect_query：Slots / Service / Config"
---

# DSH 插件契约速查

本仓库插件依赖的宿主表面。核对日期 2026-12-18；超过 90 天需重新验证。

## Slots

| Slot | 用途 | 注册形态 |
|---|---|---|
| `conversation.session.header.utilities` | 会话头部按钮 | list |
| `conversation.composer.dock` | 输入框下方状态行 | list，按 `order` 排序 |
| `plugins.row.config` | 插件行配置页 | keyed，键 `<包名>#<行 id>` |
| `shell.overlay` | 全框浮层（菜单、toast、对话框） | list，点击穿透 |

## Services（Client）

| Service | 关键方法 |
|---|---|
| `ctx.configForms` | `get(entryId)` → 共享表单；`getSnapshot()` / `mutate(ops, revision)` |
| `ctx.workspaces` | `rename(workspaceId, title)`、`create({ path })`、`insertBefore(workspaceId, beforeWorkspaceId?)` |
| `ctx.remote.desktopFiles` | `open({ path, action? })` → RemoteResult；`session/openWorkspacePath` 已迁移至此 |
| `ctx.locale` | `bind(ns)`、`register(ns, { zh, en })` |
| `ctx.get('modelDirectories')` | `directoryFor(sessionId)` → 会话目录；`store.getSnapshot().current` 包含会话选择与目录默认模型，provider 为 `{ provider, model, reasoningEffort? }` |
| `ctx.get('workspaceGroups')` | 本仓库分组插件提供；`getSnapshot()` / `subscribe()` 与分组操作，非宿主内置 |

## Host 存储与 Remote

- `ctx.storageDomain.open(defineDomain(spec))`：`spec.name` / `version` / `tables` / 可选 `global`；schema 使用 `.safeParse()` / `.parse()`（storage-domain 的 Zod 形状）。返回 `Domain`，`domain.global.get()` / `set(value)`；调用方自己负责 `domain.close()`。
- `ctx.workspaceRegistry.list()`：返回有序 `Workspace` 实体，Host 侧字段是 `id`（Client 投影是 `workspaceId`）。
- 本仓库 `workspace_groups` 域（版本 1）：`global` 为 `{ groups: [{ id, name }], memberships: { [workspaceId]: groupId } }`；分组数组顺序即显示顺序。
- 自定义 Remote 服务继承 `TypertRemoteService`，命名空间写在 `super(ctx, '<namespace>')`；plain JS 用原型上的 `@deepseek-ai/dsh-typert-protocol/remote-methods` 声明方法。源码模式下方法参数名会成为 wire 字段，Client 用 `rpc.call('/api', '<namespace>/<method>', { args: { request } })` 调用。
- RPC 结果可能被传输层包一层 `{ ok, value }`，业务方法自身也可返回 `{ ok, value | error }`；Client 需要兼容两种包装。

## DOM 契约

| 选择器 / 属性 | 来源 | 用途 |
|---|---|---|
| `[data-chat-flow-kind]` | 会话转录 | `user` / `steering` / `assistant-step` / `tool-call` / `turn-process` |
| `[data-chat-group-part]` | 助手步骤 | `response` / `reasoning` |
| `[data-turn-process-member]` | 过程成员 | 区分过程说明与最终回答 |
| `hidden="until-found"` + `beforematch` | 折叠过程 | 隐藏可被搜索，派发事件展开 |
| `[data-row-key="workspace:<id>"]` | 侧栏工作区行 | 右键菜单命中与收藏打标 |
| `[class*="title"]` | 工作区标题 span | 收藏样式目标（CSS Modules 类名含 title） |
| `[data-sidebar-list-area]` | 侧栏浏览区 | 分组插件定位工作区列表与搜索列表 |
| `[role="tree"]`（class 含 `searchTree` 时为搜索树） | 侧栏工作区树 / 搜索结果 | 分组标题注入与行排序（CSS `order`） |
| 工作区 section（树的直接子节点 `div`，内部含被 `HoverCard` `span` 包裹的项目行/会话行） | 工作区 section | 分组最小单元；`workspace:` 空 id 是宿主未分组会话段 |
| `HoverCard` 包裹的 `span` | 工作区/会话行外层 | 项目行和会话行不是 section 的直接子节点，需在 section 内向下查找 `data-row-key` |
| `[class*="projectText"] [class*="title"]` | 工作区行标题 | 搜索态按工作区标题映射分组 |
| `[class*="searchResultWorkspace"]` | 搜索结果的工作区标签 | 搜索态把会话结果归入所属分组 |
| `[data-composer-dock]` | 输入框下方状态行 | flex 行；slot 条目先渲染，宿主 ContextMeter 在其后；子项可用 CSS `order` 调整视觉顺序 |

## 宿主本地状态

- `localStorage['dsh.workspace.view.v5']`：宿主侧栏视图状态 JSON，`groupBy` 为 `workspace` / `workspace-tree` / `flat`。写入由宿主完成，分组插件只读，用来把自定义分组限制在 `workspace` 视图。
- 项目行本身可拖拽（宿主用于项目排序）；分组插件在 `workspace` 视图接管项目行拖拽并保留排序调用 `workspaces.insertBefore`。

## 插件索引（Discover）

- 索引格式为 JSON format 1，由 `@deepseek-ai/dsh-plugin-market-index` 的 `parseMarketIndex` 校验；Discover 的索引源支持直接返回 JSON 的 http(s) 地址，或 Git 仓库（默认读取默认分支根目录 `index.json`，可用 `?path=&ref=` 指定）。
- Git 索引的图标必须使用 HTTPS 绝对 URL 或 base64 `data:` URL（解码后不超过 32 KiB）；索引源的图标可相对索引 URL。
- 版本来源只支持 npm，或 https Git 仓库 + 小写 40 位 commit + 可选 `path`；安装 spec 由 `marketInstallTarget` 生成：npm 为 `name@version`，Git 为 `git+<url>.git#<commit>&path:/<path>`。
- 本仓库根目录 `index.json` 是 Git 源索引，添加索引源为 `https://github.com/devYOUK/dsh-plugins`，或 raw 地址 `https://raw.githubusercontent.com/devYOUK/dsh-plugins/main/index.json`。

## 主题 token

- 主题蓝：`--dsw-alias-state-business-primary`（DeepSeek 蓝）。
- 错误/高峰红：`--dsw-alias-state-error-primary`。
- 悬停提示：`--dsw-alias-tooltip-bg`、`--dsw-alias-tooltip-label`。
- 文本：`--dsw-alias-label-primary/secondary/tertiary`。
- 表面：`--dsw-specific-menu`、`--dsw-alias-bg-layer-2/3`、`--dsw-elevation-prominent`。

## 热更新

- `client.js` 由客户端 HMR 接收器热替换。
- `index.js` 需要一次 profile 重组；对 `.dsh/profiles/<name>/cordis.patch.yml` 写入内容可触发。
- 新增/移除包同样需要 profile 重组。
- 本仓库插件的 `workspace_groups` Host 域数据位于 `.dsh/storages` 下的 storage-json 后端；卸载插件不会自动删除该域数据。
