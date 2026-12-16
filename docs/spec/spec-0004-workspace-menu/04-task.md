---
id: spec-0004
updated: 2026-12-16
---

# 任务

- [x] 创建 `packages/workspace-menu`：manifest、patch、locale、icon
- [x] `shell.overlay` 条目与文档级 `contextmenu` 命中工作区行
- [x] 自绘菜单：打开文件资源管理器 / 重命名
- [x] 重命名对话框：预填、聚焦、空白禁用、失败提示
- [x] 打开目录失败提示
- [x] 关闭路径：外部点击、`Esc`、滚动、缩放、失焦
- [x] 收藏/取消收藏菜单项与 localStorage 持久化
- [x] 收藏后名称染主题蓝并加粗，行重建后重新打标
- [x] 安装 bundle 并确认 slot 注册 active
- [x] 修复重命名输入框每次输入都被全选覆盖（focus/select 只在打开时执行）
- [x] README、实现说明与看板更新
- [x] `npm run check` 与文档检查通过
- [x] 2026-12-16：把打开目录从已移除的 `session.openWorkspacePath` 迁到 `desktopFiles.open`
