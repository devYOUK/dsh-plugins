# 开发与维护

面向维护者；用户文档见 [根 README](../README.md)，需求方法见 [Spec-to-Delivery](spec-workflow.md)，规格索引见 [spec/](spec/README.md)。

## 目录结构

```
packages/<name>/   index.js（Host）、client.js（Client）、cordis.patch.yml、locale/、icon.svg
index.json         DSH 插件索引（format 1，Discover 索引源读取；由脚本生成）
docs/spec/         每份需求一个 spec-NNNN-<slug>/ 七件套
docs/reference/    带时效的宿主契约与本地环境事实
docs/decisions/    ADR
docs/plugins/      已交付插件的实现说明
docs/_templates/   需求模板
scripts/           check.mjs、plugin-index.mjs、deepseek-peak.mjs、workspace-groups-state.mjs、workspace-groups-client.mjs
.agents/skills/    项目内 S2D 脚本副本
AGENTS.md          本仓库的 agent 规则
```

## 需求与文档

- 新需求按 [spec-workflow.md](spec-workflow.md) 分诊 S/M/L，从 `_templates/spec/` 复制。
- 索引由 `gen_spec_index.py` 生成，不手写看板。
- reference 超过 `review_interval_days` 未核对即过期。

```powershell
npm run docs:index    # 重建 docs/spec/README.md 的索引块
npm run docs:check    # 结构、front matter、reference 时效、ADR、链接
npm run index:build   # 生成根目录 index.json
npm run index:check   # 校验 index.json 与包/提交一致（npm run check 会执行）
npm run check         # 各插件入口的语法检查 + 索引校验
npm run test:deepseek-peak
npm run test:workspace-groups
```

## 插件索引（发现页）

- 根目录 `index.json` 是 DSH 插件索引 format 1：5 个包的包名、本地化标题/描述、内联 SVG 图标、仓库信息，以及每个包的当前版本。
- 版本来源是 Git：`https://github.com/devYOUK/dsh-plugins` + 最近一次改动 `packages/<name>` 的 40 位提交 + `path: packages/<name>`；不发布 npm，也不需要 GitHub Pages。
- Discover 中添加索引源 `https://github.com/devYOUK/dsh-plugins`（Git 源，默认分支根目录 `index.json`），或 raw 地址 `https://raw.githubusercontent.com/devYOUK/dsh-plugins/main/index.json`。
- 发布流程：先提交包改动（版本号与代码）→ 运行 `npm run index:build` → 提交 `index.json` → 推送 `main`。`npm run index:check` 会在包目录有未提交改动、包提交变化或索引过期时失败。
- 不要手改 `index.json`；标题/描述来自各包 `locale/<lang>.json` 的 `meta`，图标来自 `icon.svg`，仓库 URL 来自根 `package.json` 的 `repository`。

## 热更新

| 改动 | 效果 |
|---|---|
| `client.js` | Client HMR 接收器约 1 秒内换掉，无需刷新 |
| `index.js` | 下一次 profile 重组时生效；往 `.dsh/profiles/<name>/cordis.patch.yml` 写一行内容或注释即可触发——只改 mtime 不会触发 Windows 的文件监听 |
| 新增/移除包 | 同上：需要一次 profile 重组，光跑 `dsh plugin add` 不够 |

## 插件实现说明

- [对话内搜索（chat-search）](plugins/chat-search.md)
- [Git 分支速览（git-branch-pill）](plugins/git-branch-pill.md)
- [DeepSeek 闲时/高峰（deepseek-peak）](plugins/deepseek-peak.md)
- [工作区右键菜单（workspace-menu）](plugins/workspace-menu.md)
- [工作区分组（workspace-groups）](plugins/workspace-groups.md)

要新写插件，复制任一 `packages/<name>` 目录再改名；结构见上面的目录说明。提交前跑 `npm run check` 与 `npm run docs:check`。
