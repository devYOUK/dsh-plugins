# dsh-plugins

[English](README.md) | 中文

面向 DSH（DeepSeek Harness）Web UI 的本地插件。`packages/` 下每个目录都是一个独立的 DSH bundle：装进 profile 就能在应用里用，源码也可以当作自己写插件的参考。

## 插件一览

| 插件 | 包名 | 作用 |
|---|---|---|
| 对话内搜索 / In-conversation Search | `@local/dsh-chat-search` | `Ctrl+F` 在会话正文里搜索：高亮、历史、毛玻璃搜索条，可选折叠过程搜索 |
| Git 分支速览 / Git Branch Glance | `@local/dsh-git-branch-pill` | 输入框状态行里的分支与改动统计 pill |
| DeepSeek 闲时/高峰 / DeepSeek Peak Status | `@local/dsh-deepseek-peak` | 使用 DeepSeek 模型时在输入框状态行显示闲时/高峰与当前 API 价格 |
| 工作区右键菜单 / Workspace Context Menu | `@local/dsh-workspace-menu` | 右键工作区行：用文件资源管理器打开、收藏、移动到分组、重命名 |
| 工作区分组 / Workspace Groups | `@local/dsh-workspace-groups` | 侧栏工作区的自定义分组：菜单与拖拽改组、组排序、折叠、搜索态分组 |

五个插件都面向当前 DSH Web 客户端，依赖宿主提供的 slot 与服务（`conversation.composer.dock`、`plugins.row.config`、`shell.overlay`、`ctx.configForms`、`storageDomain`、`modelDirectories`），DSH 大版本升级后可能需要小幅适配。

## 对话内搜索（chat-search）

`Ctrl+F`，或会话头部的搜索图标，会在会话上方打开浮动搜索条。

- 命中全部高亮，`Enter` / `Shift+Enter` 前后跳转。
- 开关：区分大小写（`Aa`）、全词（`W`）、正则（`.*`）、过程（包含一轮里写在工具步骤之间的过程说明；折叠的过程行也会搜索，并在命中时自动展开）。
- 搜索用户轮次、最终回答和过程说明（可见或折叠）；思考（`reasoning`）与工具输出永远不参与。
- 最近查询存在 `localStorage`。
- 搜索条外观可配置：插件 → 对话内搜索 → 配置。

| 配置项 | 字段 | 作用 |
|---|---|---|
| `transparencyPercent` | 透明度（%） | 0 = 完全不透明，100 = 完全透明 |
| `blurPx` | 毛玻璃模糊（px） | 搜索条 `backdrop-filter: blur()` 的半径 |
| `highlightPercent` | 命中高亮强度（%） | 命中矩形的 alpha |

## Git 分支速览（git-branch-pill）

输入框状态行里、内置活动 pill 与用量 pill 左侧的小 pill，显示当前分支。

- 点击弹出浮层：分支、新增（`+n`）、删除（`−n`）、未跟踪文件数。
- detached HEAD 显示短 SHA；非 git 仓库在状态行用红字显示错误码（如 `not-a-git-repo`），悬停给出完整原因。
- 每 8 秒刷新一次，打开浮层时也刷新。没有配置项。

## DeepSeek 闲时/高峰（deepseek-peak）

使用 DeepSeek 系模型时，在输入框下方状态行（轮次 / 用量 / 上下文那一行）显示 **高峰** 或 **闲时**；其他模型下隐藏。

- 高峰按 DeepSeek 官方北京时间口径：周一至周五（不含中国法定节假日）09:00–12:00、14:00–18:00；其余时间（含周末及中国法定节假日全天）为闲时。
- 高峰用红字、闲时用蓝字；悬停或键盘聚焦时显示当前时段的时间范围，以及当前模型在该时段的官方 API 价格（输入缓存命中 / 输入缓存未命中 / 输出，元/百万 tokens）。
- 显示在宿主上下文占用率指标的右侧。
- 内置 2026–2027 年中国法定节假日；之后的年份按工作日/周末判断。
- 价格内置 2026-12-18 官方价目：`deepseek-flash` 与 `deepseek-v4-pro`；未知模型显示价格未内置；价格不联网刷新。
- 没有配置项，也不保存数据。

## 工作区右键菜单（workspace-menu）

在侧栏的工作区行上右键：

- **用文件资源管理器打开**——通过 Host 的原生 opener 打开该工作区目录。
- **添加收藏 / 取消收藏**——收藏后工作区名称染成 DSH 主题蓝并加粗，选择按浏览器保存在本地。
- **移动到分组**——启用工作区分组插件时出现，二级菜单只有 **新建分组** 与 **移出当前分组** 两项。
- **重命名**——弹出预填当前标题的小对话框，确认后经工作区服务保存。

点击菜单外、按 `Esc`、滚动或窗口失焦都会关闭菜单。它只对工作区行生效；在其他地方右键仍是应用自己的菜单。

## 工作区分组（workspace-groups）

把侧栏的项目（工作区）整理成自定义分组。一个分组可以放多个项目，一个项目最多属于一个分组，新项目默认未分组。

- 右键项目 → **移动到分组**：二级菜单固定只有 **新建分组**（创建分组并把当前项目移入）与 **移出当前分组**（把项目移回未分组；未分组时禁用）两项。项目在分组之间移动只能拖到目标分组标题上。
- 右键分组标题可新建空分组、重命名或删除；删除会弹确认，组内项目回到未分组，项目本身不会删除。
- 把项目行拖到分组标题上可移入该组，拖到 **未分组** 标题上可移出。拖分组标题调整分组顺序；把项目拖到另一个项目行仍保留宿主的项目排序。
- 空分组保留。**未分组** 放在所有分组之后；没有未分组项目时隐藏。还没有任何自定义分组时，侧栏保持宿主原样，不显示分组标题或「未分组」标题。
- 从第二个分组开始，分组之间留有更大的垂直间距；分组存在时「未分组」标题也与上一组分隔。
- 分组定义、顺序与成员关系存 Host；折叠状态按浏览器保存。自定义分组只在宿主 **按工作区** 视图生效，**按工作区树** 与 **单列表** 保持宿主原样。
- 搜索时保留分组：没有命中项的分组隐藏，命中的分组展开，清空搜索后恢复搜索前的折叠状态。

## 安装

### 前置

- 已安装 DSH 桌面版或 `dsh` CLI，并有一个 profile；示例用 `desktop`。
- 用本地目录安装时，本仓库已克隆到本地。下文的 `<repo>` 指克隆路径，例如 `C:\Workspace\dsh-plugins`。

### 从发现页安装（插件索引）

仓库根目录带一份 DSH 插件索引（`index.json`，format 1），不需要克隆仓库也能在插件页浏览和安装：

1. 打开 **插件**；如果 **实验性插件** 下的 **自定义插件索引** 未开启，先打开开关。
2. 进入 **发现** 标签页，点 **添加索引源**。
3. 填入 `https://github.com/devYOUK/dsh-plugins`（Git 源，读取默认分支根目录的 `index.json`），或 raw 地址 `https://raw.githubusercontent.com/devYOUK/dsh-plugins/main/index.json`。
4. 选择插件，点 **安装**。

索引中的版本从最近一次改动 `packages/<name>` 的 Git 提交安装，不发布 npm，也不需要静态站点。维护者提交包改动后运行 `npm run index:build` 重新生成索引（见 [docs/development.md](docs/development.md)）。

### 从本地目录安装

1. 侧栏打开 **插件**。
2. 点 **添加插件**，展开箭头菜单，选择 **安装第三方插件**。
3. 填入某个包目录的绝对路径，例如 `<repo>\packages\chat-search`，点 **安装**。
4. 安装完成后点 **立即启用**。
5. 需要分支 pill、闲时/高峰指示、工作区右键菜单和工作区分组的话，对 `<repo>\packages\git-branch-pill`、`<repo>\packages\deepseek-peak`、`<repo>\packages\workspace-menu`、`<repo>\packages\workspace-groups` 重复以上步骤。

插件页会替你完成安装、选中 bundle 和 profile 重组。

### 从命令行安装

```powershell
dsh plugin --profile desktop add <repo>\packages\chat-search
dsh plugin --profile desktop add <repo>\packages\git-branch-pill
dsh plugin --profile desktop add <repo>\packages\deepseek-peak
dsh plugin --profile desktop add <repo>\packages\workspace-menu
dsh plugin --profile desktop add <repo>\packages\workspace-groups
```

`dsh plugin add` 只改 profile 清单，所以装完要重启 DSH（或触发一次 profile 重组），然后在插件页确认所有 bundle 及其行都已打开。

### 验证

- 在 **发现** 里添加本仓库索引后，能看到 5 个插件的本地化标题、描述与图标，**安装** 提供索引中的版本。
- 插件页里 **对话内搜索**、**Git 分支速览**、**DeepSeek 闲时/高峰**、**工作区右键菜单** 与 **工作区分组** 显示为已安装、已启用。
- `Ctrl+F` 能打开搜索条，输入关键词有高亮，配置页显示三个字段。
- 输入框状态行出现分支 pill，点击能弹出浮层。
- 使用 DeepSeek 模型时，状态行的上下文指标右侧出现 **高峰** 或 **闲时**，悬停可看时段范围。
- 右键工作区行能弹出工作区菜单；启用分组插件时包含 **移动到分组**。
- 创建至少一个分组后侧栏出现分组标题；有未分组项目时显示 **未分组** 标题。

## 卸载

在插件页打开对应 bundle，点 **卸载**。或用命令行：

```powershell
dsh plugin --profile desktop remove @local/dsh-chat-search
dsh plugin --profile desktop remove @local/dsh-git-branch-pill
dsh plugin --profile desktop remove @local/dsh-deepseek-peak
dsh plugin --profile desktop remove @local/dsh-workspace-menu
dsh plugin --profile desktop remove @local/dsh-workspace-groups
```

之后重启 DSH。配置写在 profile patch（`.dsh/profiles/<profile>/cordis.patch.yml`）里，不在包内，所以卸载不会删掉它；想要干净的状态，手动删掉 `- id: chat-search` 那一段。

## 配置存放位置

- 配置：上面的 profile patch，`- id: chat-search` 段。
- 搜索历史：`localStorage` 的 `dsh-chat-search:history`（按浏览器，最多 20 条）。
- 工作区分组：Host 存储域 `workspace_groups`（分组、顺序、成员关系）；分组折叠状态：`localStorage` 的 `dsh-workspace-groups:collapsed`。

## 文档

维护者文档在 [docs/](docs/README.md)：[spec-workflow.md](docs/spec-workflow.md) 说明 Spec-to-Delivery 流程，[spec/](docs/spec/README.md) 是需求索引，[reference/](docs/reference/) 与 [decisions/](docs/decisions/) 存放稳定事实与 ADR。

## License

MIT，见 [LICENSE](LICENSE)。
