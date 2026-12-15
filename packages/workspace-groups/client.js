window.__ModuleLoader__.load({
  id: '@local/dsh-workspace-groups',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef } = React;

    const NS = 'workspace.groups';
    const VIEW_STORE_KEY = 'dsh.workspace.view.v5';
    const COLLAPSED_KEY = 'dsh-workspace-groups:collapsed';
    const UNGROUPED_ID = '__ungrouped__';
    const WORKSPACE_MIME = 'application/x-dsh-workspace-id';
    const GROUP_MIME = 'application/x-dsh-group-id';
    const ROW_PREFIX = 'workspace:';
    const MENU_WIDTH = 208;

    const zh = {
      ungrouped: '未分组',
      newGroup: '新建分组…',
      newGroupTitle: '新建分组',
      newGroupHint: '输入分组名称。',
      renameGroup: '重命名…',
      renameGroupTitle: '重命名分组',
      renameGroupHint: '输入新的分组名称。',
      deleteGroup: '删除…',
      deleteGroupTitle: '删除分组',
      deleteGroupConfirm: '删除分组「{name}」？组内 {count} 个项目将回到未分组，项目本身不会删除。',
      deleteGroupEmpty: '删除分组「{name}」？该分组当前没有项目。',
      deleteAction: '删除',
      deleting: '删除中…',
      cancel: '取消',
      save: '保存',
      saving: '保存中…',
      create: '创建',
      creating: '创建中…',
      nameRequired: '名称不能为空。',
      groupActionFailed: '分组操作失败：{message}',
      groupLoadFailed: '分组加载失败：{message}',
      groupLoading: '分组加载中…',
      groupDataUnavailable: '分组数据不可用',
    };

    const en = {
      ungrouped: 'Ungrouped',
      newGroup: 'New group…',
      newGroupTitle: 'New group',
      newGroupHint: 'Enter a group name.',
      renameGroup: 'Rename…',
      renameGroupTitle: 'Rename group',
      renameGroupHint: 'Enter a new group name.',
      deleteGroup: 'Delete…',
      deleteGroupTitle: 'Delete group',
      deleteGroupConfirm: 'Delete group "{name}"? {count} projects will return to Ungrouped; the projects themselves are not deleted.',
      deleteGroupEmpty: 'Delete group "{name}"? This group currently has no projects.',
      deleteAction: 'Delete',
      deleting: 'Deleting…',
      cancel: 'Cancel',
      save: 'Save',
      saving: 'Saving…',
      create: 'Create',
      creating: 'Creating…',
      nameRequired: 'The name cannot be empty.',
      groupActionFailed: 'Group action failed: {message}',
      groupLoadFailed: 'Failed to load groups: {message}',
      groupLoading: 'Loading groups…',
      groupDataUnavailable: 'Group data is unavailable',
    };

    const menuStyle = {
      position: 'fixed',
      zIndex: 1200,
      minWidth: MENU_WIDTH,
      padding: 4,
      boxSizing: 'border-box',
      borderRadius: 'var(--dsw-radius-lg, 12px)',
      background: 'var(--dsw-specific-menu, #ffffff)',
      backdropFilter: 'var(--dsw-menu-backdrop-filter)',
      boxShadow: 'var(--dsw-elevation-prominent)',
      border: '.5px solid var(--dsw-alias-border-l2)',
      color: 'var(--dsw-alias-label-primary)',
      pointerEvents: 'auto',
    };

    const itemStyle = {
      display: 'block',
      width: '100%',
      padding: '5px 8px',
      border: 'none',
      borderRadius: 'var(--dsw-radius-sm, 6px)',
      background: 'transparent',
      color: 'var(--dsw-alias-label-primary)',
      font: 'inherit',
      fontSize: 13,
      lineHeight: '20px',
      textAlign: 'left',
      whiteSpace: 'nowrap',
      cursor: 'pointer',
    };

    const layerStyle = {
      position: 'fixed',
      inset: 0,
      zIndex: 1300,
      display: 'grid',
      placeItems: 'center',
      padding: 24,
      background: 'var(--dsw-alias-bg-mask-1, rgba(0, 0, 0, 0.18))',
      pointerEvents: 'auto',
    };

    const dialogStyle = {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      width: 'min(380px, 100%)',
      padding: 20,
      boxSizing: 'border-box',
      borderRadius: 'var(--dsw-radius-panel)',
      background: 'var(--dsw-alias-bg-layer-2)',
      boxShadow: 'var(--dsw-elevation-prominent)',
      color: 'var(--dsw-alias-label-primary)',
    };

    const titleStyle = { fontSize: 15, lineHeight: '22px', fontWeight: 500 };
    const hintStyle = { margin: 0, fontSize: 12, lineHeight: '18px', color: 'var(--dsw-alias-label-tertiary)' };
    const bodyStyle = { margin: 0, fontSize: 13, lineHeight: '20px', color: 'var(--dsw-alias-label-secondary)' };
    const errorStyle = { margin: 0, fontSize: 12, lineHeight: '18px', color: 'var(--dsw-alias-state-error-primary)' };

    const inputStyle = {
      height: 34,
      padding: '0 10px',
      border: '.5px solid var(--dsw-alias-border-l4)',
      borderRadius: 'var(--dsw-radius-md)',
      background: 'var(--dsw-alias-bg-layer-3)',
      color: 'var(--dsw-alias-label-primary)',
      font: 'inherit',
      fontSize: 13,
    };

    const footerStyle = { display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 };

    const primaryButtonStyle = {
      appearance: 'none',
      border: '1px solid transparent',
      borderRadius: 'var(--dsw-radius-md)',
      padding: '5px 14px',
      font: 'inherit',
      fontSize: 13,
      lineHeight: 1.5,
      cursor: 'pointer',
      background: 'var(--dsw-alias-label-primary)',
      color: 'var(--dsw-alias-bg-layer-3)',
    };

    const secondaryButtonStyle = {
      ...primaryButtonStyle,
      background: 'transparent',
      border: '.5px solid var(--dsw-alias-border-l4)',
      color: 'var(--dsw-alias-label-secondary)',
    };

    const dangerButtonStyle = {
      ...primaryButtonStyle,
      background: 'var(--dsw-alias-state-error-primary, #d92d20)',
      color: 'var(--dsw-alias-bg-layer-3)',
    };

    const toastStyle = {
      position: 'fixed',
      left: '50%',
      bottom: 24,
      zIndex: 1400,
      transform: 'translateX(-50%)',
      maxWidth: 'min(560px, calc(100vw - 32px))',
      padding: '8px 14px',
      borderRadius: 'var(--dsw-radius-lg)',
      background: 'var(--dsw-alias-toast-bg, #1f2329)',
      color: 'var(--dsw-alias-toast-label, #ffffff)',
      boxShadow: 'var(--dsw-elevation-prominent)',
      fontSize: 13,
      lineHeight: '20px',
      pointerEvents: 'none',
    };

    const STYLE_TEXT = [
      '[role="tree"][data-wg-tree="workspace"]{display:flex;flex-direction:column;}',
      '[role="tree"][data-wg-tree="workspace"]>[data-wg-section]{margin-top:2px !important;}',
      '[role="tree"][data-wg-tree="search"]{display:flex;flex-direction:column;}',
      '[role="tree"][data-wg-tree="search"]>[data-wg-search-row]{margin-top:2px !important;}',
      '[data-wg-hidden="1"]{display:none !important;}',
      '[data-wg-header]{position:relative;display:flex;align-items:center;gap:6px;box-sizing:border-box;height:32px;padding:0 8px;border-radius:var(--dsw-radius-md);color:var(--dsw-alias-label-secondary);font-size:14px;line-height:20px;font-weight:600;user-select:none;cursor:pointer;}',
      '[data-wg-header][data-wg-gap="1"]{margin-top:12px !important;}',
      '[data-wg-header]:hover{background-color:var(--dsw-alias-interactive-bg-hover);}',
      '[data-wg-tree="search"]>[data-wg-header]{margin-top:8px;cursor:default;}',
      '[data-wg-tree="search"]>[data-wg-header]:hover{background-color:transparent;}',
      '[data-wg-header][data-wg-search="1"] [data-wg-chevron]{display:none;}',
      '[data-wg-header][data-wg-drop="inside"]{background-color:var(--dsw-alias-state-business-tertiary);}',
      '[data-wg-header][data-wg-drop="before"]::before,[data-wg-header][data-wg-drop="after"]::after{content:"";position:absolute;left:8px;right:8px;height:2px;border-radius:1px;background:var(--dsw-alias-state-business-primary);z-index:3;}',
      '[data-wg-header][data-wg-drop="before"]::before{top:-2px;}',
      '[data-wg-header][data-wg-drop="after"]::after{bottom:-2px;}',
      '[data-wg-header][data-wg-dragging="1"]{opacity:.55;}',
      '[data-wg-chevron]{display:inline-flex;width:16px;height:20px;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary);flex:none;transition:transform .15s ease;}',
      '[data-wg-header][data-wg-collapsed="1"] [data-wg-chevron]{transform:rotate(-90deg);}',
      '[data-wg-icon]{display:inline-flex;width:16px;height:20px;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary);flex:none;}',
      '[data-wg-name]{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '[data-wg-section]{position:relative;}',
      '[data-wg-section][data-wg-drop="before"]::before,[data-wg-section][data-wg-drop="after"]::after{content:"";position:absolute;left:8px;right:8px;height:2px;border-radius:1px;background:var(--dsw-alias-state-business-primary);z-index:3;}',
      '[data-wg-section][data-wg-drop="before"]::before{top:-2px;}',
      '[data-wg-section][data-wg-drop="after"]::after{bottom:-2px;}',
    ].join('');

    const CHEVRON_SVG = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.25 6 7.75l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const GROUP_ICON_SVG = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4.5h3.8l1.1 1.2h6.1v6.3h-11V4.5Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>';

    function messageOf(error) {
      return String((error && error.message) || error);
    }

    function menuPosition(x, y, height) {
      return {
        left: Math.max(8, Math.min(x, window.innerWidth - MENU_WIDTH - 8)),
        top: Math.max(8, Math.min(y, window.innerHeight - height - 8)),
      };
    }

    function readHostGroupBy() {
      try {
        const raw = window.localStorage.getItem(VIEW_STORE_KEY);
        if (raw === null) return null;
        const parsed = JSON.parse(raw);
        if (parsed !== null && typeof parsed === 'object' && typeof parsed.groupBy === 'string') return parsed.groupBy;
        return null;
      } catch (error) {
        return null;
      }
    }

    function loadCollapsed() {
      try {
        const raw = window.localStorage.getItem(COLLAPSED_KEY);
        if (raw === null) return {};
        const parsed = JSON.parse(raw);
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
        const result = {};
        for (const [key, value] of Object.entries(parsed)) {
          if (value === true) result[key] = true;
        }
        return result;
      } catch (error) {
        return {};
      }
    }

    function saveCollapsed(value) {
      try {
        window.localStorage.setItem(COLLAPSED_KEY, JSON.stringify(value));
      } catch (error) {}
    }

    function getRpc(ctx) {
      try {
        const connection = ctx.get('connection');
        const rpc = connection && connection.rpc;
        return rpc && typeof rpc.call === 'function' ? rpc : null;
      } catch (error) {
        return null;
      }
    }

    function unwrapRemote(result) {
      let payload = result;
      if (payload && payload.ok === true && payload.value && typeof payload.value.ok === 'boolean') payload = payload.value;
      if (!payload || payload.ok !== true) {
        const failure = payload && payload.error;
        const error = new Error(String((failure && (failure.message || failure.code)) || 'unknown'));
        error.code = failure && failure.code;
        throw error;
      }
      return payload.value;
    }

    async function remoteCall(ctx, method, request) {
      const rpc = getRpc(ctx);
      if (rpc === null) throw new Error('no-connection');
      const result = await rpc.call('/api', `workspaceGroups/${method}`, { args: { request } });
      return unwrapRemote(result);
    }

    function createGroupsService(ctx, t) {
      let snapshot = { status: 'loading', groups: [], memberships: {}, dialog: null, lastError: null };
      let dialogSeq = 0;
      let errorSeq = 0;
      let refreshSeq = 0;
      const listeners = new Set();

      const emit = (next) => {
        snapshot = next;
        for (const listener of Array.from(listeners)) {
          try {
            listener();
          } catch (error) {}
        }
      };
      const patch = (part) => emit({ ...snapshot, ...part });
      const makeError = (message) => ({ id: ++errorSeq, message: String(message) });

      const applyValue = (value) => {
        const source = value !== null && typeof value === 'object' ? value : {};
        const groups = Array.isArray(source.groups)
          ? source.groups.filter((group) => group !== null && typeof group === 'object' && typeof group.id === 'string' && typeof group.name === 'string').map((group) => ({ id: group.id, name: group.name }))
          : [];
        const ids = new Set(groups.map((group) => group.id));
        const memberships = {};
        if (source.memberships !== null && typeof source.memberships === 'object' && !Array.isArray(source.memberships)) {
          for (const [workspaceId, groupId] of Object.entries(source.memberships)) {
            if (workspaceId !== '' && typeof groupId === 'string' && ids.has(groupId)) memberships[workspaceId] = groupId;
          }
        }
        patch({ groups, memberships, status: 'ready', lastError: null });
      };

      const refresh = async () => {
        const token = ++refreshSeq;
        if (snapshot.status !== 'ready') patch({ status: 'loading' });
        try {
          const value = await remoteCall(ctx, 'state', {});
          if (token !== refreshSeq) return;
          applyValue(value);
        } catch (error) {
          if (token !== refreshSeq) return;
          patch({
            status: snapshot.status === 'ready' ? 'ready' : 'error',
            lastError: makeError(t('groupLoadFailed', { message: messageOf(error) })),
          });
        }
      };

      const mutate = async (method, request) => {
        const value = await remoteCall(ctx, method, request);
        applyValue(value);
        return value;
      };

      const service = {
        getSnapshot: () => snapshot,
        subscribe(listener) {
          listeners.add(listener);
          return () => {
            listeners.delete(listener);
          };
        },
        refresh,
        async createGroup(name, workspaceId) {
          const request = { name: String(name === undefined || name === null ? '' : name) };
          if (typeof workspaceId === 'string' && workspaceId !== '') request.workspaceId = workspaceId;
          return mutate('createGroup', request);
        },
        async renameGroup(groupId, name) {
          return mutate('renameGroup', { groupId, name: String(name === undefined || name === null ? '' : name) });
        },
        async deleteGroup(groupId) {
          return mutate('deleteGroup', { groupId });
        },
        async moveWorkspace(workspaceId, groupId) {
          return mutate('moveWorkspace', { workspaceId, groupId: groupId === undefined ? null : groupId });
        },
        async reorderGroups(groupIds) {
          return mutate('reorderGroups', { groupIds: Array.from(groupIds) });
        },
        reportError(message) {
          patch({ lastError: makeError(message) });
        },
        clearError() {
          if (snapshot.lastError !== null) patch({ lastError: null });
        },
        openCreateDialog(workspaceId) {
          if (snapshot.status !== 'ready') {
            patch({ lastError: makeError(t(snapshot.status === 'loading' ? 'groupLoading' : 'groupDataUnavailable')) });
            return false;
          }
          patch({
            dialog: {
              kind: 'create',
              requestId: ++dialogSeq,
              workspaceId: typeof workspaceId === 'string' && workspaceId !== '' ? workspaceId : null,
            },
          });
          return true;
        },
        openRenameDialog(groupId) {
          const group = snapshot.groups.find((candidate) => candidate.id === groupId);
          if (group === undefined) {
            patch({ lastError: makeError(t('groupDataUnavailable')) });
            return false;
          }
          patch({ dialog: { kind: 'rename', requestId: ++dialogSeq, groupId, initialName: group.name } });
          return true;
        },
        openDeleteDialog(groupId) {
          const group = snapshot.groups.find((candidate) => candidate.id === groupId);
          if (group === undefined) {
            patch({ lastError: makeError(t('groupDataUnavailable')) });
            return false;
          }
          patch({ dialog: { kind: 'delete', requestId: ++dialogSeq, groupId, name: group.name } });
          return true;
        },
        closeDialog() {
          if (snapshot.dialog !== null) patch({ dialog: null });
        },
      };

      return service;
    }

    function createHeaderElement(groupId) {
      const header = document.createElement('div');
      header.setAttribute('data-wg-header', '1');
      header.setAttribute('data-wg-group-id', groupId);
      const chevron = document.createElement('span');
      chevron.setAttribute('data-wg-chevron', '1');
      chevron.setAttribute('aria-hidden', 'true');
      chevron.innerHTML = CHEVRON_SVG;
      const icon = document.createElement('span');
      icon.setAttribute('data-wg-icon', '1');
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = GROUP_ICON_SVG;
      const name = document.createElement('span');
      name.setAttribute('data-wg-name', '1');
      header.append(chevron, icon, name);
      return header;
    }

    function setBooleanAttr(element, name, value) {
      if (value) {
        if (element.getAttribute(name) !== '1') element.setAttribute(name, '1');
      } else if (element.hasAttribute(name)) {
        element.removeAttribute(name);
      }
    }

    function setOrder(element, value) {
      const order = String(value);
      if (element.style.order !== order) element.style.order = order;
    }

    function updateHeader(header, groupId, name, search, order, collapsed, gap) {
      header.setAttribute('data-wg-group-id', groupId);
      if (search) {
        header.setAttribute('data-wg-search', '1');
        header.removeAttribute('data-wg-collapsible');
        header.removeAttribute('data-wg-collapsed');
        header.removeAttribute('data-wg-dragging');
        header.setAttribute('role', 'presentation');
        header.removeAttribute('tabindex');
        header.removeAttribute('draggable');
      } else {
        header.removeAttribute('data-wg-search');
        header.setAttribute('data-wg-collapsible', '1');
        header.setAttribute('role', 'button');
        header.setAttribute('tabindex', '0');
        header.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        setBooleanAttr(header, 'data-wg-collapsed', collapsed);
        header.setAttribute('draggable', groupId === UNGROUPED_ID ? 'false' : 'true');
      }
      const nameElement = header.querySelector('[data-wg-name]');
      if (nameElement !== null) {
        if (nameElement.textContent !== name) nameElement.textContent = name;
        nameElement.setAttribute('title', name);
      }
      setOrder(header, order);
      setBooleanAttr(header, 'data-wg-gap', gap === true);
    }

    function clearSection(section) {
      section.removeAttribute('data-wg-section');
      section.removeAttribute('data-wg-owner');
      section.removeAttribute('data-wg-workspace-id');
      section.removeAttribute('data-wg-hidden');
      section.removeAttribute('data-wg-drop');
      section.style.order = '';
    }

    function clearSearchRow(row) {
      row.removeAttribute('data-wg-search-row');
      row.removeAttribute('data-wg-owner');
      row.removeAttribute('data-wg-hidden');
      row.removeAttribute('data-wg-drop');
      row.style.order = '';
    }

    function clearUi(ui) {
      if (ui === null) return;
      for (const header of ui.headers.values()) header.remove();
      ui.headers.clear();
      for (const section of ui.sections) clearSection(section);
      ui.sections.clear();
      for (const row of ui.rows) clearSearchRow(row);
      ui.rows.clear();
      if (ui.tree !== null) ui.tree.removeAttribute('data-wg-tree');
      ui.tree = null;
      ui.kind = null;
    }

    function extractWorkspaceId(row) {
      const key = row.getAttribute('data-row-key');
      if (key === null || !key.startsWith(ROW_PREFIX)) return null;
      const value = key.slice(ROW_PREFIX.length);
      return value === '' ? null : value;
    }

    function sectionTitle(row) {
      if (row === null) return '';
      const target = row.querySelector('[class*="projectText"] [class*="title"]') ?? row.querySelector('[class*="title"]');
      return target === null ? '' : String(target.textContent || '').trim();
    }

    function WorkspaceGroupsOverlay({ ctx, t, service, useWorkspaces = () => [] }) {
      const workspaces = useWorkspaces((state) => state.items);
      const [snapshot, setSnapshot] = useState(() => service.getSnapshot());
      const [collapsed, setCollapsed] = useState(loadCollapsed);
      const [menu, setMenu] = useState(null);
      const [hover, setHover] = useState(null);
      const [dialogDraft, setDialogDraft] = useState({ requestId: null, value: '', error: null, busy: false });
      const menuRef = useRef(null);
      const inputRef = useRef(null);
      const snapshotRef = useRef(snapshot);
      const collapsedRef = useRef(collapsed);
      const workspacesRef = useRef(workspaces);
      const tRef = useRef(t);
      const labelsRef = useRef({ byLabel: new Map(), byWorkspace: new Map() });
      const lastModeRef = useRef(null);
      const uiRef = useRef({ kind: null, tree: null, headers: new Map(), sections: new Set(), rows: new Set() });
      const dragRef = useRef(null);
      const dropRef = useRef(null);
      const syncRef = useRef(() => {});
      snapshotRef.current = snapshot;
      collapsedRef.current = collapsed;
      workspacesRef.current = workspaces;
      tRef.current = t;

      const dialog = snapshot.dialog;
      const dialogId = dialog === null ? null : dialog.requestId;
      const draft = dialog !== null && dialogDraft.requestId === dialog.requestId
        ? dialogDraft
        : {
            requestId: dialogId,
            value: dialog !== null && dialog.kind === 'rename' ? (dialog.initialName ?? '') : '',
            error: null,
            busy: false,
          };

      const clearDropTarget = () => {
        const drop = dropRef.current;
        if (drop !== null && drop.element !== null && drop.element.isConnected) drop.element.removeAttribute('data-wg-drop');
        dropRef.current = null;
      };

      const setDropTarget = (element, kind, info) => {
        clearDropTarget();
        if (element === null) return;
        element.setAttribute('data-wg-drop', kind);
        dropRef.current = { ...info, element };
      };

      const clearDragState = () => {
        clearDropTarget();
        const drag = dragRef.current;
        if (drag !== null && drag.source !== undefined && drag.source !== null) drag.source.removeAttribute('data-wg-dragging');
        dragRef.current = null;
      };

      const applySync = () => {
        const ui = uiRef.current;
        const snapshotNow = snapshotRef.current;
        const collapsedNow = collapsedRef.current;
        const tNow = tRef.current;
        const area = document.querySelector('[data-sidebar-list-area]');
        if (area === null) {
          clearUi(ui);
          return;
        }
        const trees = Array.from(area.querySelectorAll('[role="tree"]'));
        const searchTree = trees.find((tree) => String(tree.className || '').includes('searchTree')) ?? null;
        const workspaceTree = trees.find((tree) => tree !== searchTree) ?? null;

        let mode = readHostGroupBy();
        if (mode !== null) {
          lastModeRef.current = mode;
        } else if (workspaceTree !== null) {
          mode = 'workspace';
          lastModeRef.current = mode;
        } else {
          mode = lastModeRef.current;
        }
        if (mode !== 'workspace') {
          clearUi(ui);
          return;
        }
        if (snapshotNow.status !== 'ready') {
          clearUi(ui);
          return;
        }

        if (searchTree !== null) {
          if (snapshotNow.groups.length === 0) {
            clearUi(ui);
            return;
          }
          if (ui.kind !== 'search' || ui.tree !== searchTree) {
            clearUi(ui);
            ui.kind = 'search';
            ui.tree = searchTree;
          }
          searchTree.setAttribute('data-wg-tree', 'search');
          const groupIds = new Set(snapshotNow.groups.map((group) => group.id));
          const fallbackLabels = new Map();
          for (const workspace of workspacesRef.current) {
            if (workspace === null || typeof workspace !== 'object' || typeof workspace.workspaceId !== 'string' || typeof workspace.title !== 'string') continue;
            if (!fallbackLabels.has(workspace.title)) fallbackLabels.set(workspace.title, workspace.workspaceId);
          }
          const byLabel = labelsRef.current.byLabel;
          const buckets = new Map(snapshotNow.groups.map((group) => [group.id, []]));
          const ungroupedRows = [];
          const nextRows = new Set();
          const rows = Array.from(searchTree.children).filter((element) => element.getAttribute('role') === 'treeitem');
          for (const row of rows) {
            if (row.hasAttribute('data-wg-header')) continue;
            const labelElement = row.querySelector('[class*="searchResultWorkspace"]');
            const label = labelElement === null ? '' : String(labelElement.textContent || '').trim();
            const workspaceId = byLabel.get(label) ?? fallbackLabels.get(label) ?? null;
            const owner = workspaceId !== null && groupIds.has(snapshotNow.memberships[workspaceId]) ? snapshotNow.memberships[workspaceId] : UNGROUPED_ID;
            if (owner === UNGROUPED_ID) ungroupedRows.push(row);
            else buckets.get(owner).push(row);
            nextRows.add(row);
          }
          const desiredHeaders = new Set();
          let headerCount = 0;
          const getHeader = (groupId, name, order) => {
            desiredHeaders.add(groupId);
            let header = ui.headers.get(groupId);
            if (header === undefined) {
              header = createHeaderElement(groupId);
              ui.headers.set(groupId, header);
            }
            if (header.parentElement !== searchTree) searchTree.appendChild(header);
            updateHeader(header, groupId, name, true, order, false, headerCount > 0);
            headerCount += 1;
          };
          snapshotNow.groups.forEach((group, groupIndex) => {
            const groupRows = buckets.get(group.id);
            if (groupRows.length === 0) return;
            getHeader(group.id, group.name, groupIndex * 100000);
            groupRows.forEach((row, index) => {
              row.setAttribute('data-wg-search-row', '1');
              row.setAttribute('data-wg-owner', group.id);
              row.removeAttribute('data-wg-hidden');
              setOrder(row, groupIndex * 100000 + 1 + index);
            });
          });
          if (ungroupedRows.length > 0) {
            const groupIndex = snapshotNow.groups.length;
            getHeader(UNGROUPED_ID, tNow('ungrouped'), groupIndex * 100000);
            ungroupedRows.forEach((row, index) => {
              row.setAttribute('data-wg-search-row', '1');
              row.setAttribute('data-wg-owner', UNGROUPED_ID);
              row.removeAttribute('data-wg-hidden');
              setOrder(row, groupIndex * 100000 + 1 + index);
            });
          }
          for (const [groupId, header] of Array.from(ui.headers.entries())) {
            if (!desiredHeaders.has(groupId)) {
              header.remove();
              ui.headers.delete(groupId);
            }
          }
          for (const oldRow of ui.rows) {
            if (!nextRows.has(oldRow)) clearSearchRow(oldRow);
          }
          ui.rows = nextRows;
          return;
        }

        if (workspaceTree === null) {
          clearUi(ui);
          return;
        }
        if (ui.kind !== 'tree' || ui.tree !== workspaceTree) {
          clearUi(ui);
          ui.kind = 'tree';
          ui.tree = workspaceTree;
        }
        if (snapshotNow.groups.length === 0) {
          clearUi(ui);
          return;
        }

        const sections = [];
        const nextSections = new Set();
        for (const child of Array.from(workspaceTree.children)) {
          if (child.hasAttribute('data-wg-header')) continue;
          const row = child.querySelector('[data-row-key^="workspace:"]');
          const hasSession = row === null && child.querySelector('[data-row-key^="session:"]') !== null;
          if (row === null && !hasSession) continue;
          const workspaceId = row === null ? null : extractWorkspaceId(row);
          const label = row === null ? '' : sectionTitle(row);
          sections.push({ element: child, workspaceId, label });
          nextSections.add(child);
        }

        const byLabel = new Map();
        const byWorkspace = new Map();
        for (const entry of sections) {
          if (entry.workspaceId === null) continue;
          if (entry.label !== '') {
            byWorkspace.set(entry.workspaceId, entry.label);
            if (!byLabel.has(entry.label)) byLabel.set(entry.label, entry.workspaceId);
          } else {
            const workspace = workspacesRef.current.find((item) => item && item.workspaceId === entry.workspaceId);
            if (workspace !== undefined && typeof workspace.title === 'string' && workspace.title !== '') {
              if (!byLabel.has(workspace.title)) byLabel.set(workspace.title, entry.workspaceId);
              byWorkspace.set(entry.workspaceId, workspace.title);
            }
          }
        }
        labelsRef.current = { byLabel, byWorkspace };

        const groupIds = new Set(snapshotNow.groups.map((group) => group.id));
        const buckets = new Map(snapshotNow.groups.map((group) => [group.id, []]));
        const ungroupedSections = [];
        for (const entry of sections) {
          const owner = entry.workspaceId !== null && groupIds.has(snapshotNow.memberships[entry.workspaceId])
            ? snapshotNow.memberships[entry.workspaceId]
            : UNGROUPED_ID;
          if (owner === UNGROUPED_ID) ungroupedSections.push(entry);
          else buckets.get(owner).push(entry);
        }

        const desiredHeaders = new Set();
        let headerCount = 0;
        const getHeader = (groupId, name, order, isCollapsed) => {
          desiredHeaders.add(groupId);
          let header = ui.headers.get(groupId);
          if (header === undefined) {
            header = createHeaderElement(groupId);
            ui.headers.set(groupId, header);
          }
          if (header.parentElement !== workspaceTree) workspaceTree.appendChild(header);
          updateHeader(header, groupId, name, false, order, isCollapsed, headerCount > 0);
          headerCount += 1;
        };
        const setSection = (entry, owner, order) => {
          entry.element.setAttribute('data-wg-section', '1');
          entry.element.setAttribute('data-wg-owner', owner);
          if (entry.workspaceId !== null) entry.element.setAttribute('data-wg-workspace-id', entry.workspaceId);
          else entry.element.removeAttribute('data-wg-workspace-id');
          setOrder(entry.element, order);
          setBooleanAttr(entry.element, 'data-wg-hidden', collapsedNow[owner] === true);
        };

        snapshotNow.groups.forEach((group, groupIndex) => {
          const groupSections = buckets.get(group.id);
          getHeader(group.id, group.name, groupIndex * 100000, collapsedNow[group.id] === true);
          groupSections.forEach((entry, index) => setSection(entry, group.id, groupIndex * 100000 + 1 + index));
        });
        if (ungroupedSections.length > 0) {
          const groupIndex = snapshotNow.groups.length;
          getHeader(UNGROUPED_ID, tNow('ungrouped'), groupIndex * 100000, collapsedNow[UNGROUPED_ID] === true);
          ungroupedSections.forEach((entry, index) => setSection(entry, UNGROUPED_ID, groupIndex * 100000 + 1 + index));
        }
        for (const [groupId, header] of Array.from(ui.headers.entries())) {
          if (!desiredHeaders.has(groupId)) {
            header.remove();
            ui.headers.delete(groupId);
          }
        }
        for (const oldSection of ui.sections) {
          if (!nextSections.has(oldSection)) clearSection(oldSection);
        }
        ui.sections = nextSections;
        workspaceTree.setAttribute('data-wg-tree', 'workspace');
      };

      syncRef.current = applySync;

      useEffect(() => {
        if (service.getSnapshot().status !== 'ready') service.refresh();
      }, [service]);

      useEffect(() => {
        const unsubscribe = service.subscribe(() => setSnapshot(service.getSnapshot()));
        setSnapshot(service.getSnapshot());
        return unsubscribe;
      }, [service]);

      const workspaceKey = workspaces.map((workspace) => workspace.workspaceId).join('|');

      useEffect(() => {
        if (service.getSnapshot().status === 'ready') service.refresh();
      }, [workspaceKey, service]);

      useEffect(() => {
        syncRef.current();
      }, [snapshot, collapsed]);

      useEffect(() => {
        const error = snapshot.lastError;
        if (error === null) return undefined;
        const timer = window.setTimeout(() => {
          service.clearError();
        }, 4000);
        return () => window.clearTimeout(timer);
      }, [snapshot.lastError, service]);

      useEffect(() => {
        if (dialogId === null) return undefined;
        const input = inputRef.current;
        if (input !== null) {
          input.focus();
          input.select();
        }
        return undefined;
      }, [dialogId]);

      useEffect(() => {
        if (dialogId === null) return undefined;
        const onKeyDown = (event) => {
          if (event.key !== 'Escape' || draft.busy) return;
          service.closeDialog();
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => document.removeEventListener('keydown', onKeyDown, true);
      }, [dialogId, draft.busy, service]);

      useEffect(() => {
        if (menu === null) return undefined;
        const onPointerDown = (event) => {
          if (menuRef.current !== null && menuRef.current.contains(event.target)) return;
          setMenu(null);
        };
        const onKeyDown = (event) => {
          if (event.key === 'Escape') setMenu(null);
        };
        const close = () => setMenu(null);
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        document.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        window.addEventListener('blur', close);
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
          document.removeEventListener('scroll', close, true);
          window.removeEventListener('resize', close);
          window.removeEventListener('blur', close);
        };
      }, [menu]);

      useEffect(() => {
        const ui = uiRef.current;
        let frame = 0;
        const schedule = () => {
          if (frame !== 0) return;
          frame = window.requestAnimationFrame(() => {
            frame = 0;
            syncRef.current();
          });
        };
        const sidebar = document.querySelector('[data-slot="sidebar"]') ?? document.body;
        const observer = new MutationObserver(schedule);
        observer.observe(sidebar, { childList: true, subtree: true });
        const modeTimer = window.setInterval(() => {
          const mode = readHostGroupBy();
          if (mode !== lastModeRef.current) {
            lastModeRef.current = mode;
            schedule();
          }
        }, 1000);

        const headerFromEvent = (event) => {
          if (!(event.target instanceof Element)) return null;
          return event.target.closest('[data-wg-header]');
        };

        const toggleCollapsed = (groupId) => {
          setCollapsed((current) => {
            const next = { ...current };
            if (next[groupId] === true) delete next[groupId];
            else next[groupId] = true;
            saveCollapsed(next);
            return next;
          });
        };

        const onDocumentClick = (event) => {
          const header = headerFromEvent(event);
          if (header === null) return;
          if (uiRef.current.kind !== 'tree') return;
          if (header.getAttribute('data-wg-collapsible') !== '1') return;
          const groupId = header.getAttribute('data-wg-group-id');
          if (groupId === null) return;
          event.preventDefault();
          event.stopPropagation();
          toggleCollapsed(groupId);
        };

        const onDocumentKeyDown = (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          const header = headerFromEvent(event);
          if (header === null) return;
          if (uiRef.current.kind !== 'tree') return;
          if (header.getAttribute('data-wg-collapsible') !== '1') return;
          const groupId = header.getAttribute('data-wg-group-id');
          if (groupId === null) return;
          event.preventDefault();
          event.stopPropagation();
          toggleCollapsed(groupId);
        };

        const onDocumentContextMenu = (event) => {
          const header = headerFromEvent(event);
          if (header === null) {
            setMenu(null);
            return;
          }
          if (header.getAttribute('data-wg-search') === '1') {
            event.preventDefault();
            return;
          }
          const groupId = header.getAttribute('data-wg-group-id');
          if (groupId === null) return;
          event.preventDefault();
          const position = menuPosition(event.clientX, event.clientY, groupId === UNGROUPED_ID ? 52 : 104);
          setHover(null);
          setMenu({ ...position, groupId });
        };

        const eventTypes = (event) => {
          const transfer = event.dataTransfer;
          if (transfer === null || transfer === undefined || transfer.types === null || transfer.types === undefined) return [];
          try {
            return Array.from(transfer.types);
          } catch (error) {
            return [];
          }
        };

        const onDragStart = (event) => {
          const uiNow = uiRef.current;
          if (uiNow.kind !== 'tree') return;
          const target = event.target instanceof Element ? event.target : null;
          if (target === null) return;
          const header = target.closest('[data-wg-header]');
          if (header !== null) {
            if (header.getAttribute('data-wg-search') === '1') return;
            const groupId = header.getAttribute('data-wg-group-id');
            if (groupId === null || groupId === UNGROUPED_ID) return;
            event.stopImmediatePropagation();
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData(GROUP_MIME, groupId);
            clearDragState();
            dragRef.current = { type: 'group', groupId, source: header };
            header.setAttribute('data-wg-dragging', '1');
            return;
          }
          const row = target.closest('[data-row-key^="workspace:"]');
          if (row === null) return;
          const workspaceId = extractWorkspaceId(row);
          if (workspaceId === null) return;
          event.stopImmediatePropagation();
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData(WORKSPACE_MIME, workspaceId);
          clearDragState();
          dragRef.current = { type: 'workspace', workspaceId };
        };

        const onDragOver = (event) => {
          const types = eventTypes(event);
          if (!types.includes(WORKSPACE_MIME) && !types.includes(GROUP_MIME)) return;
          if (uiRef.current.kind !== 'tree') return;
          const drag = dragRef.current;
          if (drag === null) return;
          const target = event.target instanceof Element ? event.target : null;
          if (target === null) return;
          const header = target.closest('[data-wg-header]');
          if (header !== null) {
            if (header.getAttribute('data-wg-search') === '1') return;
            const targetGroupId = header.getAttribute('data-wg-group-id');
            if (targetGroupId === null) return;
            if (drag.type === 'group') {
              if (targetGroupId === UNGROUPED_ID || targetGroupId === drag.groupId) {
                clearDropTarget();
                return;
              }
              const rect = header.getBoundingClientRect();
              const half = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
              setDropTarget(header, half, { kind: 'group-reorder', groupId: targetGroupId, half });
            } else {
              setDropTarget(header, 'inside', { kind: 'group-move', groupId: targetGroupId });
            }
            event.preventDefault();
            event.stopPropagation();
            event.dataTransfer.dropEffect = 'move';
            return;
          }
          if (drag.type === 'workspace') {
            const row = target.closest('[data-row-key^="workspace:"]');
            if (row !== null) {
              const targetId = extractWorkspaceId(row);
              if (targetId !== null && targetId !== drag.workspaceId) {
                const section = row.closest('[data-wg-section]');
                if (section !== null) {
                  const rect = row.getBoundingClientRect();
                  const half = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                  setDropTarget(section, half, { kind: 'workspace-reorder', targetId, half });
                  event.preventDefault();
                  event.stopPropagation();
                  event.dataTransfer.dropEffect = 'move';
                  return;
                }
              }
            }
          }
          clearDropTarget();
        };

        const reportActionError = (error) => {
          service.reportError(tRef.current('groupActionFailed', { message: messageOf(error) }));
        };

        const onDrop = (event) => {
          const types = eventTypes(event);
          if (!types.includes(WORKSPACE_MIME) && !types.includes(GROUP_MIME)) return;
          const drag = dragRef.current;
          const drop = dropRef.current;
          if (drag === null || drop === null) return;
          event.preventDefault();
          event.stopPropagation();
          const dragCopy = drag;
          clearDragState();

          if (drop.kind === 'group-move') {
            const targetGroupId = drop.groupId === UNGROUPED_ID ? null : drop.groupId;
            service.moveWorkspace(dragCopy.workspaceId, targetGroupId).catch(reportActionError);
            return;
          }
          if (drop.kind === 'group-reorder') {
            const ids = snapshotRef.current.groups.map((group) => group.id);
            if (!ids.includes(dragCopy.groupId) || !ids.includes(drop.groupId)) return;
            const rest = ids.filter((id) => id !== dragCopy.groupId);
            const targetIndex = rest.indexOf(drop.groupId);
            if (targetIndex === -1) return;
            const insertAt = drop.half === 'after' ? targetIndex + 1 : targetIndex;
            const next = [...rest.slice(0, insertAt), dragCopy.groupId, ...rest.slice(insertAt)];
            if (next.join('|') === ids.join('|')) return;
            service.reorderGroups(next).catch(reportActionError);
            return;
          }
          if (drop.kind === 'workspace-reorder') {
            const workspaceId = dragCopy.workspaceId;
            const tree = uiRef.current.tree;
            if (tree === null) return;
            const rowElements = Array.from(tree.querySelectorAll('[data-wg-section] [data-row-key^="workspace:"]'));
            const ids = rowElements.map((row) => extractWorkspaceId(row)).filter((id) => id !== null);
            if (!ids.includes(workspaceId) || !ids.includes(drop.targetId)) return;
            const rest = ids.filter((id) => id !== workspaceId);
            const targetIndex = rest.indexOf(drop.targetId);
            if (targetIndex === -1) return;
            const insertAt = drop.half === 'after' ? targetIndex + 1 : targetIndex;
            const next = [...rest.slice(0, insertAt), workspaceId, ...rest.slice(insertAt)];
            if (next.join('|') === ids.join('|')) return;
            const anchorId = next[insertAt + 1];
            const workspaceService = ctx.workspaces;
            if (workspaceService === undefined || workspaceService === null || typeof workspaceService.insertBefore !== 'function') {
              service.reportError(tRef.current('groupActionFailed', { message: 'workspace ordering is unavailable' }));
              return;
            }
            Promise.resolve().then(() => workspaceService.insertBefore(workspaceId, anchorId)).catch(reportActionError);
          }
        };

        const onDragEnd = () => {
          clearDragState();
        };

        document.addEventListener('click', onDocumentClick, true);
        document.addEventListener('keydown', onDocumentKeyDown, true);
        document.addEventListener('contextmenu', onDocumentContextMenu, true);
        document.addEventListener('dragstart', onDragStart, true);
        document.addEventListener('dragover', onDragOver, true);
        document.addEventListener('drop', onDrop, true);
        document.addEventListener('dragend', onDragEnd, true);

        return () => {
          observer.disconnect();
          window.clearInterval(modeTimer);
          if (frame !== 0) window.cancelAnimationFrame(frame);
          document.removeEventListener('click', onDocumentClick, true);
          document.removeEventListener('keydown', onDocumentKeyDown, true);
          document.removeEventListener('contextmenu', onDocumentContextMenu, true);
          document.removeEventListener('dragstart', onDragStart, true);
          document.removeEventListener('dragover', onDragOver, true);
          document.removeEventListener('drop', onDrop, true);
          document.removeEventListener('dragend', onDragEnd, true);
          clearDragState();
          clearUi(ui);
        };
      }, [service, ctx]);

      const menuItem = (id, label, action) => h('button', {
        type: 'button',
        role: 'menuitem',
        style: { ...itemStyle, background: hover === id ? 'var(--dsw-alias-interactive-bg-hover)' : 'transparent' },
        onMouseEnter: () => setHover(id),
        onMouseLeave: () => setHover(null),
        onClick: action,
      }, label);

      const renderMenu = () => {
        if (menu === null) return null;
        const group = snapshot.groups.find((candidate) => candidate.id === menu.groupId);
        if (group === undefined && menu.groupId !== UNGROUPED_ID) return null;
        return h('div', { ref: menuRef, role: 'menu', style: { ...menuStyle, left: menu.left, top: menu.top } },
          menuItem('new', t('newGroup'), () => {
            service.openCreateDialog();
            setMenu(null);
          }),
          menu.groupId === UNGROUPED_ID || group === undefined ? null : h(React.Fragment, null,
            menuItem('rename', t('renameGroup'), () => {
              service.openRenameDialog(group.id);
              setMenu(null);
            }),
            menuItem('delete', t('deleteGroup'), () => {
              service.openDeleteDialog(group.id);
              setMenu(null);
            })));
      };

      const submitName = async (event) => {
        event.preventDefault();
        if (dialog === null || draft.busy || dialog.kind === 'delete') return;
        const name = draft.value.trim();
        if (name === '') {
          setDialogDraft({ ...draft, error: t('nameRequired') });
          return;
        }
        setDialogDraft({ ...draft, busy: true, error: null });
        try {
          if (dialog.kind === 'create') await service.createGroup(name, dialog.workspaceId ?? undefined);
          else await service.renameGroup(dialog.groupId, name);
          service.closeDialog();
        } catch (error) {
          setDialogDraft((current) => current.requestId === dialog.requestId
            ? { ...current, busy: false, error: t('groupActionFailed', { message: messageOf(error) }) }
            : current);
        }
      };

      const confirmDelete = async () => {
        if (dialog === null || dialog.kind !== 'delete' || draft.busy) return;
        setDialogDraft({ ...draft, busy: true, error: null });
        try {
          await service.deleteGroup(dialog.groupId);
          service.closeDialog();
        } catch (error) {
          setDialogDraft((current) => current.requestId === dialog.requestId
            ? { ...current, busy: false, error: t('groupActionFailed', { message: messageOf(error) }) }
            : current);
        }
      };

      const renderDialog = () => {
        if (dialog === null) return null;
        const isDelete = dialog.kind === 'delete';
        const group = isDelete ? snapshot.groups.find((candidate) => candidate.id === dialog.groupId) : null;
        const groupName = isDelete ? (group === undefined ? dialog.name : group.name) : '';
        const memberCount = isDelete ? Object.values(snapshot.memberships).filter((groupId) => groupId === dialog.groupId).length : 0;
        const title = dialog.kind === 'create' ? t('newGroupTitle') : dialog.kind === 'rename' ? t('renameGroupTitle') : t('deleteGroupTitle');
        const description = isDelete
          ? (memberCount > 0 ? t('deleteGroupConfirm', { name: groupName, count: memberCount }) : t('deleteGroupEmpty', { name: groupName }))
          : dialog.kind === 'create' ? t('newGroupHint') : t('renameGroupHint');
        const content = dialog.kind === 'create' || dialog.kind === 'rename'
          ? h('form', { style: dialogStyle, role: 'dialog', 'aria-modal': 'true', 'aria-label': title, onSubmit: submitName },
              h('div', { style: titleStyle }, title),
              h('p', { style: hintStyle }, description),
              h('input', {
                key: dialog.requestId,
                ref: inputRef,
                style: inputStyle,
                value: draft.value,
                disabled: draft.busy,
                'aria-label': title,
                onChange: (event) => setDialogDraft({ ...draft, value: event.target.value, error: null }),
              }),
              draft.error === null ? null : h('p', { style: errorStyle, role: 'alert' }, draft.error),
              h('div', { style: footerStyle },
                h('button', { type: 'button', style: secondaryButtonStyle, disabled: draft.busy, onClick: () => service.closeDialog() }, t('cancel')),
                h('button', {
                  type: 'submit',
                  style: { ...primaryButtonStyle, opacity: draft.busy || draft.value.trim() === '' ? 0.4 : 1 },
                  disabled: draft.busy || draft.value.trim() === '',
                }, draft.busy ? (dialog.kind === 'create' ? t('creating') : t('saving')) : (dialog.kind === 'create' ? t('create') : t('save')))))
          : h('div', { style: dialogStyle, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
              h('div', { style: titleStyle }, title),
              h('p', { style: bodyStyle }, description),
              draft.error === null ? null : h('p', { style: errorStyle, role: 'alert' }, draft.error),
              h('div', { style: footerStyle },
                h('button', { type: 'button', style: secondaryButtonStyle, disabled: draft.busy, onClick: () => service.closeDialog() }, t('cancel')),
                h('button', { type: 'button', style: { ...dangerButtonStyle, opacity: draft.busy ? 0.4 : 1 }, disabled: draft.busy, onClick: confirmDelete }, draft.busy ? t('deleting') : t('deleteAction'))));
        return h('div', {
          style: layerStyle,
          onPointerDown: (event) => {
            if (event.target === event.currentTarget && !draft.busy) service.closeDialog();
          },
        }, content);
      };

      return h(React.Fragment, null,
        h('style', { 'data-wg-style': '1' }, STYLE_TEXT),
        renderMenu(),
        renderDialog(),
        snapshot.lastError === null ? null : h('div', { style: toastStyle, role: 'status' }, snapshot.lastError.message));
    }

    return {
      inject: ['slots', 'connection', 'locale', 'workspaces'],
      apply(ctx) {
        const t = ctx.locale.bind(NS);
        ctx.effect(() => ctx.locale.register(NS, { zh: zh, en: en }), 'workspace-groups: dictionaries');
        const service = createGroupsService(ctx, t);
        ctx.provide('workspaceGroups', service);
        ctx.on('connection/reset', () => {
          service.refresh();
        });
        service.refresh();
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'workspace-groups',
          order: 30,
        }, (props) => h(WorkspaceGroupsOverlay, {
          ctx: ctx,
          t: t,
          service: service,
          useWorkspaces: props.useWorkspaces,
        })));
      },
    };
  },
});
