---
id: spec-0007
updated: 2026-12-18
---

# 需求

## 背景与问题

仓库现有 5 个 DSH 插件包，但只记录了本地目录安装（克隆仓库后填绝对路径）和命令行安装。仓库没有 DSH 插件索引，因此「插件 → 发现」无法添加本仓库并浏览、安装这些插件；用户事先必须克隆仓库，也无法从发现页看到标题、描述、图标和安装版本。

## 目标

- 仓库根目录提供合法的 DSH 插件索引 `index.json`（format 1），列出 `packages/` 下全部 5 个 bundle，包含包名、本地化标题/描述、图标、作者、仓库链接和 0.1.0 版本。
- 每个版本的安装来源是 https Git 仓库 + 40 位提交 + 包目录（`packages/<name>`），不需要把包发布到 npm，也不需要 GitHub Pages 或额外静态站点。
- 在「发现」中添加 `https://github.com/devYOUK/dsh-plugins`（Git 索引源，读取默认分支根 `index.json`）或 raw 索引地址后，可以浏览 5 个插件并安装；版本固定到包含对应包代码的提交。
- 提供 `npm run index:build` 从各包清单、`locale/` 和 `icon.svg` 重新生成索引；`npm run index:check` 校验索引与包、提交一致（包目录有未提交改动、包提交变化或索引过期时失败），并纳入 `npm run check`。
- 根 README、中文 README、`docs/development.md` 与 `docs/reference/dsh-plugin-contracts.md` 说明安装入口、索引来源和维护流程。

## 非目标

- 不发布 npm 包，不改各包的 `private` 或 `@local/*` 包名。
- 不启用 GitHub Pages、GitHub Actions 或其他托管基础设施。
- 不维护历史版本/标签版本列表；索引只列每个包当前 `package.json` 的版本。
- 不修改插件运行时、`cordis.patch.yml`、Host/Client 行为、存储或 profile。
- 不新增包内 README 或 Discover 详细介绍文档。

## 验收标准

| # | 可观察行为 | 验收方式 |
|---|---|---|
| 1 | 根目录 `index.json` 为 format 1，包含 5 个插件，名称/标题/描述/图标/仓库信息齐全 | DSH 的 `parseMarketIndex` 校验通过；结构断言 |
| 2 | 每个版本的来源为 https Git 仓库 + 40 位提交 + `packages/<name>`，且该提交中的包名/版本与索引一致 | 校验器与脚本校验；检查 Git 提交内容 |
| 3 | `https://github.com/devYOUK/dsh-plugins` 可作为 Git 索引源识别，并指向默认分支根 `index.json`；raw 地址可直接读取 | DSH 索引源解析与 URL 可访问性检查 |
| 4 | 索引版本生成的安装 spec 可安装对应包（0.1.0） | pnpm 按 `marketInstallTarget` 生成的 spec 安装验证 |
| 5 | `npm run index:build` 可重建索引；`npm run index:check` 与 `npm run check` 通过；索引过期或包目录未提交时校验失败 | 命令输出 |
| 6 | 发现页添加本仓库索引后显示 5 个插件，安装按钮可用并可安装 | 发现页实机验收（G5） |
| 7 | README/中文 README/开发文档/参考文档说明发现页用法与索引维护流程 | 文档检查 |

## 影响面

- 新增：`index.json`、`scripts/plugin-index.mjs`、本 spec 目录。
- 修改：根 `package.json`（`repository`、`check`、`index:build`、`index:check`）、`README.md`、`README.zh.md`、`docs/development.md`、`docs/README.md`、`docs/reference/dsh-plugin-contracts.md`。
- 不改：插件包代码、`cordis.patch.yml`、profile 配置与存储。
- 风险：索引使用固定提交，包改动后忘记重建/提交会让索引停留在旧版本；`npm run check` 与 `index:check` 负责拦截过期索引。Git 索引图标必须内联或为 HTTPS 绝对地址，已在生成器中固定为内联 SVG。
