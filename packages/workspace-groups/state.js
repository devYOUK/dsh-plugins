/** Error with a stable business code for the workspace-groups Remote. */
export class GroupError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'GroupError';
    this.code = code;
  }
}

export function emptyState() {
  return { groups: [], memberships: {} };
}

function normalizeName(value) {
  if (typeof value !== 'string') throw new GroupError('group-name-required', 'group name must be a string');
  const name = value.trim();
  if (name === '') throw new GroupError('group-name-required', 'group name is required');
  return name;
}

function objectOrEmpty(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function workspaceIdSet(workspaceIds) {
  const ids = workspaceIds instanceof Set ? workspaceIds : new Set(workspaceIds instanceof Array ? workspaceIds : []);
  return new Set(Array.from(ids, (id) => String(id)).filter((id) => id !== ''));
}

function requireWorkspace(workspaceIds, value) {
  if (typeof value !== 'string' || value === '' || !workspaceIds.has(value)) {
    throw new GroupError('workspace-not-found', 'workspace does not exist');
  }
  return value;
}

function requireGroup(state, groupId) {
  if (typeof groupId !== 'string' || groupId === '') throw new GroupError('group-not-found', 'group does not exist');
  const index = state.groups.findIndex((group) => group.id === groupId);
  if (index === -1) throw new GroupError('group-not-found', 'group does not exist');
  return index;
}

/** Keep only well-formed groups and memberships that reference a known group. */
export function normalizeState(value) {
  const source = objectOrEmpty(value);
  const groups = [];
  const groupIds = new Set();
  if (Array.isArray(source.groups)) {
    for (const group of source.groups) {
      if (group === null || typeof group !== 'object') continue;
      if (typeof group.id !== 'string' || group.id === '' || typeof group.name !== 'string') continue;
      if (groupIds.has(group.id)) continue;
      groupIds.add(group.id);
      groups.push({ id: group.id, name: group.name });
    }
  }
  const memberships = {};
  const sourceMemberships = objectOrEmpty(source.memberships);
  for (const [workspaceId, groupId] of Object.entries(sourceMemberships)) {
    if (workspaceId === '' || typeof groupId !== 'string' || !groupIds.has(groupId)) continue;
    memberships[workspaceId] = groupId;
  }
  return { groups, memberships };
}

/** Remove memberships for workspaces that no longer exist. */
export function pruneState(state, workspaceIds) {
  const source = normalizeState(state);
  const ids = workspaceIdSet(workspaceIds);
  const memberships = {};
  for (const [workspaceId, groupId] of Object.entries(source.memberships)) {
    if (ids.has(workspaceId)) memberships[workspaceId] = groupId;
  }
  return { groups: source.groups, memberships };
}

/**
 * Create a group at the end of the order. When workspaceId is supplied, the
 * workspace is moved into the new group in the same state transition.
 */
export function createGroupState(state, request, workspaceIds, groupId) {
  const source = normalizeState(state);
  const input = objectOrEmpty(request);
  const name = normalizeName(input.name);
  if (typeof groupId !== 'string' || groupId === '') throw new GroupError('group-id-required', 'group id is required');
  if (source.groups.some((group) => group.id === groupId)) throw new GroupError('group-id-exists', 'group id already exists');
  const ids = workspaceIdSet(workspaceIds);
  let workspaceId;
  if (input.workspaceId !== undefined && input.workspaceId !== null) {
    workspaceId = requireWorkspace(ids, input.workspaceId);
  }
  const groups = [...source.groups, { id: groupId, name }];
  const memberships = { ...source.memberships };
  if (workspaceId !== undefined) memberships[workspaceId] = groupId;
  return { state: { groups, memberships }, groupId };
}

export function renameGroupState(state, request) {
  const source = normalizeState(state);
  const input = objectOrEmpty(request);
  const index = requireGroup(source, input.groupId);
  const name = normalizeName(input.name);
  const groups = source.groups.slice();
  groups[index] = { ...groups[index], name };
  return { state: { groups, memberships: source.memberships } };
}

export function deleteGroupState(state, request) {
  const source = normalizeState(state);
  const input = objectOrEmpty(request);
  const index = requireGroup(source, input.groupId);
  const groups = source.groups.filter((_, candidate) => candidate !== index);
  const memberships = {};
  for (const [workspaceId, groupId] of Object.entries(source.memberships)) {
    if (groupId !== input.groupId) memberships[workspaceId] = groupId;
  }
  return { state: { groups, memberships } };
}

export function moveWorkspaceState(state, request, workspaceIds) {
  const source = normalizeState(state);
  const input = objectOrEmpty(request);
  const ids = workspaceIdSet(workspaceIds);
  const workspaceId = requireWorkspace(ids, input.workspaceId);
  const memberships = { ...source.memberships };
  if (input.groupId === null) {
    delete memberships[workspaceId];
  } else {
    requireGroup(source, input.groupId);
    memberships[workspaceId] = input.groupId;
  }
  return { state: { groups: source.groups, memberships } };
}

export function reorderGroupsState(state, request) {
  const source = normalizeState(state);
  const input = objectOrEmpty(request);
  if (!Array.isArray(input.groupIds)) throw new GroupError('group-order-invalid', 'groupIds must be an array');
  if (input.groupIds.length !== source.groups.length) {
    throw new GroupError('group-order-invalid', 'groupIds must contain every group exactly once');
  }
  const seen = new Set();
  for (const groupId of input.groupIds) {
    if (typeof groupId !== 'string' || seen.has(groupId)) {
      throw new GroupError('group-order-invalid', 'groupIds must contain every group exactly once');
    }
    seen.add(groupId);
  }
  const byId = new Map(source.groups.map((group) => [group.id, group]));
  const groups = [];
  for (const groupId of input.groupIds) {
    const group = byId.get(groupId);
    if (group === undefined) throw new GroupError('group-order-invalid', 'groupIds must contain every group exactly once');
    groups.push(group);
  }
  return { state: { groups, memberships: source.memberships } };
}
