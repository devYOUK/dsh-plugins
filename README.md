# dsh-plugins

English | [中文](README.zh.md)

Local plugins for the DSH (DeepSeek Harness) Web UI. Every directory under
`packages/` is a standalone DSH bundle: install it into a profile and it appears
in the app; the source also doubles as a reference for writing your own.

## Plugins

| Plugin | Package | What it does |
|---|---|---|
| 对话内搜索 / In-conversation Search | `@local/dsh-chat-search` | `Ctrl+F` search over the transcript: highlights, history, glass-styled bar, optional folded-process search |
| Git 分支速览 / Git Branch Glance | `@local/dsh-git-branch-pill` | Branch and diff-stat pill in the composer status row |
| DeepSeek 闲时/高峰 / DeepSeek Peak Status | `@local/dsh-deepseek-peak` | Shows peak/off-peak and the current API price in the composer status row for DeepSeek models |
| 工作区右键菜单 / Workspace Context Menu | `@local/dsh-workspace-menu` | Right-click a workspace row: open it in Explorer, favorite it, move it to a group, or rename it |
| 工作区分组 / Workspace Groups | `@local/dsh-workspace-groups` | Custom groups for sidebar workspaces: menu and drag assignment, group order, collapse, grouped search |

All five target the current DSH Web client. They rely on host slots and
services (`conversation.composer.dock`, `plugins.row.config`, `shell.overlay`,
`ctx.configForms`, `storageDomain`, `modelDirectories`), so a major DSH upgrade
may need small adjustments.

## In-conversation Search (chat-search)

`Ctrl+F` — or the search icon in the session header — opens a floating search
bar over the transcript.

- Highlights every hit, `Enter` / `Shift+Enter` step forward and back.
- Toggles: case-sensitive (`Aa`), whole word (`W`), regex (`.*`), and 过程
  (include the narration a turn writes between tool steps; folded process rows
  are searched too and auto-expanded when matched).
- Searches user turns, the final answer and process narration (visible or
  folded); thinking (`reasoning`) and tool output never match.
- Recent queries stay in `localStorage`.
- The bar's look is configurable: 插件 → 对话内搜索 → 配置.

| Setting | Field | Effect |
|---|---|---|
| `transparencyPercent` | 透明度（%） | 0 = solid background, 100 = fully see-through |
| `blurPx` | 毛玻璃模糊（px） | radius of the bar's `backdrop-filter: blur()` |
| `highlightPercent` | 命中高亮强度（%） | alpha of the hit rectangles |

## Git Branch Glance (git-branch-pill)

A small pill left of the built-in activity and usage pills in the composer
status row, showing the current branch.

- Click it for a popover: branch, insertions (`+n`), deletions (`−n`), and the
  number of untracked files.
- Detached HEAD shows the short SHA; a non-repository workspace shows the
  error code (`not-a-git-repo`) in red, with the full reason on hover.
- Refreshes every 8 seconds and when the popover opens. No configuration.

## DeepSeek Peak / Off-peak (deepseek-peak)

Shows **高峰** or **闲时** in the composer status row (the 轮次 / usage /
context row) while the selected model is a DeepSeek model; it is hidden for
other models.

- Peak uses DeepSeek's official Beijing-time schedule: Monday–Friday (excluding
  Chinese statutory holidays) 09:00–12:00 and 14:00–18:00. All other times,
  including weekends and Chinese public holidays, are off-peak.
- Peak text is red and off-peak text is blue. Hover or focus the indicator to
  see the current period's time range and the selected model's official API
  price (input cache hit / cache miss / output, CNY per million tokens).
- Positioned immediately to the right of the host's context-usage indicator.
- 2026–2027 Chinese statutory holiday dates are built in; later years fall back
  to weekday/weekend detection.
- Price data is embedded from the 2026-12-18 official API price list for
  `deepseek-flash` and `deepseek-v4-pro`; unknown models show a "price not
  bundled" note. No network refresh.
- No configuration or stored data.

## Workspace Context Menu (workspace-menu)

Right-click a workspace row in the sidebar:

- **Open in File Explorer** — opens the workspace directory through the host's
  native opener.
- **Add to favorites / Remove from favorites** — a favorited workspace name is
  tinted with the DSH theme blue and set in semibold; the choice is stored per
  browser.
- **Move to group** — when the workspace-groups plugin is enabled, opens a
  two-item submenu: **New group** and **Remove from current group**.
- **Rename** — opens a small dialog prefilled with the current title and saves
  through the workspace service.

The menu closes on an outside click, `Esc`, scrolling or window blur. It only
reacts to workspace rows; right-clicking anywhere else keeps the app's own menu.

## Workspace Groups (workspace-groups)

Organize sidebar projects (workspaces) into custom groups. A group can contain
several projects; a project belongs to at most one group, and new projects
start ungrouped.

- Right-click a workspace and choose **Move to group**. Its submenu has exactly
  two items: **New group** (creates a group and moves the current project into
  it) and **Remove from current group** (returns the project to Ungrouped;
  disabled when the project is not in a group). Moving a project to an existing
  group is done only by dragging it onto that group's header.
- Right-click a group header to create an empty group, rename it, or delete it.
  Deleting asks for confirmation; its projects return to Ungrouped and are not
  removed.
- Drag a project row onto a group header to move it, or onto the **Ungrouped**
  header to remove it. Drag group headers to reorder the groups. Dragging a
  project onto another project row keeps the host's workspace reorder.
- Empty groups stay visible. **Ungrouped** sits after all groups and disappears
  when no ungrouped projects exist. Before the first custom group exists, the
  sidebar keeps the host layout and shows no group or Ungrouped header.
- Consecutive group blocks have extra vertical spacing, starting with the second
  group; the Ungrouped header is separated from the previous group as well.
- Group definitions, order, and memberships are stored on the Host. Collapse
  state is stored per browser. Grouping applies in the host's **WorkSpace**
  view; **Workspace Tree** and **In one list** keep the host layout.
- Search keeps groups: groups without matches are hidden, matched groups are
  shown expanded, and clearing search restores the previous collapse state.

## Install

### Prerequisites

- The DSH desktop app, or the `dsh` CLI, with a profile. The examples use the
  profile `desktop`.
- For local-directory installation, this repository cloned locally. Below,
  `<repo>` stands for the clone path, for example `C:\Workspace\dsh-plugins`.

### From the Discover page (plugin index)

The repository root contains a DSH plugin index (`index.json`, format 1), so the
plugins can be browsed and installed from the Plugins page without a local
checkout:

1. Open **Plugins** and switch on **Custom plugin indexes** under
   **Experimental plugins** if it is off.
2. Open the **Discover** tab and choose **Add index source**.
3. Enter `https://github.com/devYOUK/dsh-plugins` (a Git source that reads
   `index.json` from the default branch), or the raw URL
   `https://raw.githubusercontent.com/devYOUK/dsh-plugins/main/index.json`.
4. Choose a plugin and press **Install**.

Each listed version installs from the Git commit that last changed its
`packages/<name>` directory; nothing is published to npm and no static site is
needed. Maintainers regenerate the index with `npm run index:build` after
committing package changes (see [docs/development.md](docs/development.md)).

### From a local checkout

1. Open **插件** in the sidebar.
2. Click **添加插件**, open the arrow menu, choose **安装第三方插件**.
3. Enter the absolute path of one package directory, for example
   `<repo>\packages\chat-search`, press **安装**.
4. When the install finishes, click **立即启用**.
5. Repeat for `<repo>\packages\git-branch-pill`,
   `<repo>\packages\deepseek-peak`, `<repo>\packages\workspace-menu`, and
   `<repo>\packages\workspace-groups` if you want the branch pill, the peak
   indicator, the workspace context menu, and workspace groups.

The page installs, selects the bundle and recomposes the profile for you.

### From the CLI

```powershell
dsh plugin --profile desktop add <repo>\packages\chat-search
dsh plugin --profile desktop add <repo>\packages\git-branch-pill
dsh plugin --profile desktop add <repo>\packages\deepseek-peak
dsh plugin --profile desktop add <repo>\packages\workspace-menu
dsh plugin --profile desktop add <repo>\packages\workspace-groups
```

`dsh plugin add` only edits the profile manifest, so restart DSH afterwards (or
trigger a profile recomposition) and confirm all bundles — and their rows —
are switched on in the Plugins page.

### Verify

- In **Discover**, the repository index lists all five plugins with localized
  titles, descriptions and icons, and **Install** offers the listed version.
- The Plugins page lists **对话内搜索**, **Git 分支速览**, **DeepSeek 闲时/高峰**,
  **工作区右键菜单** and **工作区分组** as installed and enabled.
- `Ctrl+F` opens the search bar, typing highlights matches, and the 配置 page
  shows three fields.
- The composer status row shows the branch pill; clicking it opens the popover.
- With a DeepSeek model selected, the status row shows **高峰** or **闲时** to
  the right of the context indicator; hover shows the time range.
- Right-clicking a workspace row opens the workspace menu, including
  **Move to group** when the grouping plugin is enabled.
- Group headers appear in the sidebar; an **Ungrouped** header appears while
  ungrouped projects exist, once at least one custom group exists.

## Uninstall

From the Plugins page: open the bundle and choose **卸载**. Or from the CLI:

```powershell
dsh plugin --profile desktop remove @local/dsh-chat-search
dsh plugin --profile desktop remove @local/dsh-git-branch-pill
dsh plugin --profile desktop remove @local/dsh-deepseek-peak
dsh plugin --profile desktop remove @local/dsh-workspace-menu
dsh plugin --profile desktop remove @local/dsh-workspace-groups
```

Restart DSH afterwards. Settings are persisted in the profile patch
(`.dsh/profiles/<profile>/cordis.patch.yml`), not in the package, so they are
not removed with the plugin; delete the `- id: chat-search` block if you want a
clean slate.

## Where settings live

- Config: the profile patch above, under `- id: chat-search`.
- Search history: `localStorage` key `dsh-chat-search:history` (per browser,
  capped at 20 entries).
- Workspace groups: the Host storage domain `workspace_groups` (groups, order,
  memberships). Group collapse state: `localStorage` key
  `dsh-workspace-groups:collapsed`.

## Documentation

Maintainer docs live in [docs/](docs/README.md):
[spec-workflow.md](docs/spec-workflow.md) explains the Spec-to-Delivery process,
[spec/](docs/spec/README.md) indexes requirements, and
[reference/](docs/reference/) / [decisions/](docs/decisions/) hold durable facts
and ADRs.

## License

MIT — see [LICENSE](LICENSE).
