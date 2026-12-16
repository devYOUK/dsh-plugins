---
id: spec-0005
updated: 2026-12-16
---

# 上线

## 上线增量

- 新增 `@local/dsh-workspace-groups` bundle：Host 分组存储与 Remote、Client 分组服务、侧栏分组标题/拖拽/搜索态分组。
- 修改 `@local/dsh-workspace-menu`：在有分组服务时显示「移动到分组」二级菜单（只有「新建分组」「移出当前分组」两项）。

## 验证

- 安装/启用新 bundle 后，工作区右键菜单出现「移动到分组」二级菜单，分组标题可见。
- 重启 DSH、换浏览器打开同一 profile 后，分组与成员关系仍存在。
- 切到「按工作区树」「单列表」时宿主视图不被插件改动。

## 回滚

- 关闭或卸载 `@local/dsh-workspace-groups`：分组标题、拖拽与「移动到分组」入口消失；`workspace-menu` 保持原有菜单。`workspace-menu` 的改动为向后兼容，需要时可单独回退其版本。
- Host 存储域 `workspace_groups` 中保留分组数据；卸载不会自动删除该数据，重新安装后会再次出现。若需要彻底清除，按存储后端的数据目录手动清理（不写进本 spec）。
- 浏览器折叠状态留在 `localStorage` 的 `dsh-workspace-groups:collapsed`。

## 发布与部署

- 实际版本：0.1.0；2026-12-16 已链接安装到本地 profile 并启用（Host 行与客户端 slot active）。
- 验收：2026-12-16 用户确认分组功能。
- 部署事实（profile/启动方式）见 `docs/deploy/`；本文件不记录主机或绝对路径。
