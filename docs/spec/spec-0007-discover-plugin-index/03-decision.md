---
id: spec-0007
updated: 2026-12-18
---

# 决策

| # | 决策 | 备选 | 结论 | 理由 |
|---|---|---|---|---|
| D1 | 索引存放与托管位置 | GitHub Pages/静态站点；根目录 `index.json` | 仓库根目录 `index.json` | Discover 支持 Git 仓库索引源，默认读取默认分支根 `index.json`；无需启用 Pages 或新增部署流程。raw URL 也可直接用同一文件。 |
| D2 | 版本安装来源 | 发布 npm；Git 提交 + 子目录 | Git 提交 + `packages/<name>` | 包是 `private` 的 `@local/*` 包，未发布 npm；Git 来源让发现页直接固定到包含该版本代码的提交。 |
| D3 | 图标表示 | 相对 URL 文件；内联 base64 data URL | 内联 base64 SVG | Git 索引的图标要求 HTTPS 绝对 URL 或 data URL；内联让索引单文件自包含、同时兼容 Git 与 raw 索引源，现有图标很小。 |
| D4 | 版本历史 | 维护所有历史 tag 的多版本；只列当前版本 | 只列当前 `package.json` 版本 | 仓库没有版本 tag/发布节奏；当前目标只是让发现页能安装，需要历史版本时再扩展。 |
| D5 | 索引同步方式 | GitHub Actions 自动提交；本地脚本 + `npm run check` | `index:build` / `index:check` 本地脚本，`check` 串联校验 | 不引入 CI/基础设施；提交包改动后运行脚本并提交索引；未提交/过期索引在本地检查失败。 |

## 影响

- 索引文件由脚本生成，不要手改；标题/描述/图标/版本变化都要先改包，重新运行 `npm run index:build` 并提交根 `index.json`。
- 包目录一旦有新提交（即使版本号不变），索引的提交和发布时间会变化，需重新生成；`npm run check` 会失败直到更新。
- 依赖 DSH format 1 的约束：Git 来源为 https URL + 40 位小写 commit + 相对 path；图标为 HTTPS 绝对 URL 或 base64 data URL（≤32 KiB）。
