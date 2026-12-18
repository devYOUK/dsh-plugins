---
id: spec-0007
updated: 2026-12-18
---

# 任务

## 任务

- [x] 根 `package.json` 增加 `repository` 与 `index:build` / `index:check`，`check` 串联索引校验
- [x] 新增 `scripts/plugin-index.mjs`：读取包清单/locale/icon/最近提交，生成并校验根 `index.json`
- [x] 生成根 `index.json`（5 个插件，Git 提交来源，内联图标）
- [x] 用 DSH 索引校验器验证 Git 与 raw 两种索引 URL，并核对安装 spec
- [x] 用 pnpm 按安装 spec 在临时目录安装一个包并核对版本
- [x] 更新 `README.md`、`README.zh.md` 的发现页安装说明与验证项
- [x] 更新 `docs/development.md`、`docs/reference/dsh-plugin-contracts.md`、`docs/README.md`
- [x] 新建 spec-0007 七件套并运行 `npm run docs:index`
- [x] 运行 `npm run check` 与 `npm run docs:check`
- [x] 提交并推送 `origin/main`，使发现页索引源可读取
- [ ] G5：发现页实机验收并回写验收结论
