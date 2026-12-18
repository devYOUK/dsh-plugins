---
id: spec-0007
updated: 2026-12-18
---

# 上线

## 上线增量

- 仓库根新增 `index.json`，DSH 发现页可添加本仓库为插件索引源。
- 新增 `npm run index:build` / `npm run index:check`，`npm run check` 纳入索引校验。
- 新增/更新发现页安装与索引维护文档；不改插件包运行时与 profile。

## 验证

- 2026-12-18 已推送 `origin/main`（`c476661`）；`https://raw.githubusercontent.com/devYOUK/dsh-plugins/main/index.json` 返回 200 且内容与仓库一致。
- 在 DSH「插件 → 发现 → 添加索引源」添加 `https://github.com/devYOUK/dsh-plugins`，看到 5 个插件及本地化标题/图标，安装后显示已安装 0.1.0。
- 运行 `npm run index:check` 确认索引与包提交一致。

## 回滚

- 撤销索引提交（恢复无索引状态）即可让新索引源失效；已添加索引源的用户在发现页删除该索引源。
- 不影响已安装插件、profile 配置、Host 存储或浏览器本地数据。

## 发布与部署

- 发布版本：0.1.0（插件版本不变；新增索引发布产物）。
- 部署环境事实：不涉及主机/路径/端口，见仓库根 `index.json` 与 `docs/reference/dsh-plugin-contracts.md`。
