---
id: spec-0005
updated: 2026-12-16
---

# 任务

- [x] 创建 `packages/workspace-groups`：manifest、patch、locale（zh/en）、icon、README/实现说明
- [x] Host：`workspace_groups` storage domain、串行队列、工作区清理、远程方法 `state/createGroup/renameGroup/deleteGroup/moveWorkspace/reorderGroups`
- [x] Client：`workspaceGroups` 服务（快照/订阅/对话框请求）、RPC 调用与错误处理、Host 状态加载
- [x] `shell.overlay` 条目：视图模式识别、侧栏树同步、分组/未分组标题注入、CSS order、折叠状态与 MutationObserver 重同步
- [x] 分组标题交互：折叠、右键菜单、新建/重命名/删除对话框、删除确认、错误提示
- [x] 项目行拖拽接管：拖到分组标题、拖到未分组标题、拖到项目行的宿主排序保留
- [x] 分组标题拖拽排序与指示器、Host 持久化
- [x] 搜索态分组：workspace 标签映射、无命中隐藏、命中展开、清空恢复折叠状态
- [x] `workspace-menu` 集成：「移动到分组」二级菜单（固定两项：新建分组 / 移出当前分组）、仅拖拽改组、可选服务缺失时回退
- [x] 非目标视图（按工作区树/单列表）下不注入分组的门控
- [x] 纯逻辑断言与客户端接线测试、`npm run check`、`npm run docs:check`
- [x] 安装 bundle 并确认 Host 行与客户端 slot active；客户端热替换验证
- [x] G5：用户实机验收并回写 `05-acceptance.md`、Gate log、README 与相关 reference（2026-12-16 用户认可分组功能）
- [x] 更新根 README/开发文档与 S2D 索引
- [x] 按 2026-12-15 反馈把「移动到分组」改为固定两项的二级菜单（新建分组 / 移出当前分组），组间移动只保留拖拽
- [x] 二级菜单改为仅 hover/点击「移动到分组」时展开，鼠标离开一级项和子菜单后收起
- [x] 没有任何自定义分组时不注入分组标题（也不显示「未分组」标题），侧栏保持宿主原样
- [x] 修复宿主 `HoverCard` `span` 包裹项目/会话行导致 section 识别不到的问题（改为 section 内向下查找）
- [x] 从第二个分组开始加大与前一个分组的垂直间距（未分组标题同样分隔）
- [x] 分组标题文字改用次要文字色 token（浅一档）
- [x] 删除分组标题前的文件夹图标，只保留折叠箭头
- [x] 分组标题行高增大到 38px
- [x] 分组区域内项目行/会话行增加左缩进（覆盖 `--dsh-workspace-indent` 为 12px）
