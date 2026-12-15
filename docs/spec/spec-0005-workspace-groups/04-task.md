---
id: spec-0005
updated: 2026-12-15
---

# 任务

- [ ] 创建 `packages/workspace-groups`：manifest、patch、locale（zh/en）、icon、README/实现说明
- [ ] Host：`workspace_groups` storage domain、串行队列、工作区清理、远程方法 `state/createGroup/renameGroup/deleteGroup/moveWorkspace/reorderGroups`
- [ ] Client：`workspaceGroups` 服务（快照/订阅/对话框请求）、RPC 调用与错误处理、Host 状态加载
- [ ] `shell.overlay` 条目：视图模式识别、侧栏树同步、分组/未分组标题注入、CSS order、折叠状态与 MutationObserver 重同步
- [ ] 分组标题交互：折叠、右键菜单、新建/重命名/删除对话框、删除确认、错误提示
- [ ] 项目行拖拽接管：拖到分组标题、漏到未分组标题、拖到项目行的宿主排序保留
- [ ] 分组标题拖拽排序与指示器、Host 持久化
- [ ] 搜索态分组：workspace 标签映射、无命中隐藏、命中展开、清空恢复折叠状态
- [ ] `workspace-menu` 集成：「移动到分组」子菜单、新建分组入口、移出分组、可选服务缺失时回退
- [ ] 非目标视图（按工作区树/单列表）下不注入分组并有回归检查
- [ ] 纯逻辑断言与模块/服务冒烟测试、`npm run check`、`npm run docs:check`
- [ ] 安装 bundle 并确认 slot/service active；客户端热替换验证
- [ ] 实机验收并回写 `05-acceptance.md`、Gate log、README 与相关 reference
- [ ] 更新根 README/开发文档的插件清单与 S2D 索引
