---
id: spec-0007
updated: 2026-12-18
---

# 验收

## 环境

- DSH 0.3.0-rc.4（app.asar 安装），profile `desktop`，Linux，仓库 `/home/jackie/work_space/dsh-plugins`（仅本地验证环境，不写入部署事实）。
- 索引 format 1；涉及的 5 个包均为 0.1.0。

## 证据

- 结构检查：`npm run check` 通过（各插件入口语法检查 + `ok index.json (5 plugin(s))`）；在 `packages/chat-search` 放入一个未跟踪临时文件后 `node scripts/plugin-index.mjs check` 以 `packages/chat-search has uncommitted changes` 退出 1（已清理临时文件）。
- 索引校验：DSH `@deepseek-ai/dsh-plugin-market-index` 的 `parseMarketIndex` 对 `git+https://github.com/devYOUK/dsh-plugins.git` 与 `https://raw.githubusercontent.com/devYOUK/dsh-plugins/main/index.json` 两个基准均返回 5 个插件；`marketInstallTarget` 生成的 spec 为 `git+https://github.com/devYOUK/dsh-plugins.git#<40位提交>&path:/packages/<name>`。
- 索引源解析：`isGitMarketIndexSourceAddress('https://github.com/devYOUK/dsh-plugins')` 为 `true`，`gitMarketIndexSource` 归一化为 `git+https://github.com/devYOUK/dsh-plugins.git`。
- 安装来源：在临时目录用 pnpm 按 `@local/dsh-chat-search` 的 Git 安装 spec 安装成功，读回版本 `0.1.0`。
- 发布检查：提交 `c476661` 已推送 `origin/main`；`https://raw.githubusercontent.com/devYOUK/dsh-plugins/main/index.json` 返回 HTTP 200，内容与仓库根 `index.json` 逐字节一致；`git ls-remote` 显示 `main` 为该提交。
- 文档：`npm run docs:index` 更新 7 个需求；`npm run docs:check` → `checked specs=7 references=2 adrs=2 links=127 errors=0 warnings=0`。
- 实机验证：**未验证**——当前会话没有浏览器控制；未在 DSH「发现」页实际操作添加索引源、查看卡片或点击安装。已验证到格式校验、索引源解析、安装 spec 生成与 pnpm 按 spec 安装层。

## 结论

G4 自检通过，待用户 G5：在发现页添加 `https://github.com/devYOUK/dsh-plugins` 并确认能浏览/安装 5 个插件。
