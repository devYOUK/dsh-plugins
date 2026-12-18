---
id: spec-0007
updated: 2026-12-18
---

# 方案

## 实现方案

- 在仓库根放 `index.json`：Discover 的 Git 索引源默认读取默认分支根目录的 `index.json`，无需额外 path 参数；同一文件的 raw URL 也可直接作为 HTTP 索引源。
- 新增纯 Node 的 `scripts/plugin-index.mjs`，支持 `build` / `check`：
  - 从根 `package.json` 的 `repository.url` 读取仓库地址；按固定顺序（chat-search、git-branch-pill、deepseek-peak、workspace-menu、workspace-groups）遍历 `packages/`，未知新包追加在后。
  - 标题/描述读取每个包 `locale/<lang>.json` 的 `meta.title` / `meta.description`，输出本地化对象；图标读取 `icon.svg` 转为 base64 `data:image/svg+xml;base64,...`。
  - 版本来自包 `package.json`；来源提交取最近一次改动该包目录的 Git 提交（`git log -1 --format=%H%n%ct -- packages/<name>`），`publishTimestamp` 用该提交时间。
  - 包目录有未提交改动时拒绝生成/校验，避免索引指向不含当前代码的提交。
  - `build` 写根 `index.json`；`check` 重新计算期望索引并与文件逐字节比较，并做 format 1 基本结构/图标大小/提交格式校验。
- `package.json` 的 `check` 串联 `node scripts/plugin-index.mjs check`；新增 `index:build`、`index:check`。
- 文档：READMEs 增加发现页安装步骤；`docs/development.md` 增加索引维护章节；`docs/reference/dsh-plugin-contracts.md` 记录索引格式与安装 spec 契约。

## 接口与数据

- 新增发布产物：根 `index.json`（DSH plugin market index format 1）。
- 每个插件条目：`name`、`title`（en/zh）、`description`（en/zh）、内联 base64 `icon`、`author`、`homepage`、`repository`（url + directory）、`versions[0]`（`version`、`publishTimestamp`、`source.type=git`、source.url、40 位 commit、`path: packages/<name>`）。
- 安装 spec 由 DSH 生成：`git+https://github.com/devYOUK/dsh-plugins.git#<commit>&path:/packages/<name>`。
- 新增 npm 脚本：`index:build`、`index:check`；`check` 追加索引校验。
- 不改 Host/Client 服务、slot、Config、Remote、存储键或 DOM 契约。

## 测试与验证

- 结构检查：`npm run check`（语法 + 索引校验）、`npm run docs:check`、`npm run docs:index`。
- 行为断言：用 DSH 自带 `@deepseek-ai/dsh-plugin-market-index` 的 `parseMarketIndex` 验证 Git 索引 URL 与 raw URL 两种基准；用 `marketInstallTarget` 得到安装 spec；用 pnpm 在临时目录按该 spec 安装一个包并核对版本。
- 实机验证：在 DSH「插件 → 发现 → 添加索引源」添加本仓库地址并安装（G5，需要用户确认）；无浏览器控制时记录为未验证。
