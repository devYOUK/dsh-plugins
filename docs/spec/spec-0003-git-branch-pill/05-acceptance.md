---
id: spec-0003
updated: 2026-12-18
---

# 验收

## 环境

- DSH 桌面版，profile `desktop`，Windows；仓库会话至少一个 git 工作区。
- 包：`packages/git-branch-pill` 0.1.0。

## 证据

- `npm run check`：`git-branch-pill/index.js`、`git-branch-pill/client.js` 通过。
- `conversation.composer.dock` 中 `git-branch-pill`（`order: -1`）注册 active。
- 用户实机使用：分支 pill 与改动概览可见；非仓库会话显示红字错误码是后续补丁的需求来源。

## 结论

通过。git 数据解析没有独立断言脚本，边界（无 HEAD、worktree、二进制文件）以代码审阅与实机观察为准；未做自动化端到端验证。2026-11-13 用户明确认可全部 spec 验收通过。

## 2026-12-18 修复：点击面板位置不正确

- 现象：点击 Git 分支 pill 后，改动面板出现在错误位置。
- 原因：面板是 `position: fixed`，但直接渲染在 composer dock 内；宿主 composer 的 fixed 包含块会让基于视口计算出的 `left`/`bottom` 偏移。
- 修复：通过 slot 标准 prop 的 `useDocumentPortal()` 把面板渲染到 document body；`panelRef` 改挂真实面板根元素以保持点击面板不关闭；打开时滚动/缩放自动关闭。
- 验证：`node --check`、`npm run check`、`docs:check` 通过；客户端 HMR 后 slot 仍 active。实机弹窗位置待用户确认。
