import assert from 'node:assert/strict';
import {
  GroupError,
  createGroupState,
  deleteGroupState,
  moveWorkspaceState,
  normalizeState,
  pruneState,
  renameGroupState,
  reorderGroupsState,
} from '../packages/workspace-groups/state.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok   ${name}`);
}
function rejects(fn, code) {
  assert.throws(fn, (error) => error instanceof GroupError && error.code === code);
}

check('normalizeState drops malformed records and dangling memberships', () => {
  const state = normalizeState({
    groups: [{ id: 'g1', name: 'A' }, { id: 'g1', name: 'dup' }, { id: 2, name: 'bad' }, null],
    memberships: { 'ws-1': 'g1', 'ws-2': 'missing', '': 'g1' },
  });
  assert.deepEqual(state, { groups: [{ id: 'g1', name: 'A' }], memberships: { 'ws-1': 'g1' } });
});

check('pruneState removes memberships for deleted workspaces but keeps groups', () => {
  const state = pruneState(
    { groups: [{ id: 'g1', name: 'A' }], memberships: { 'ws-1': 'g1', 'ws-2': 'g1' } },
    new Set(['ws-1']),
  );
  assert.deepEqual(state, { groups: [{ id: 'g1', name: 'A' }], memberships: { 'ws-1': 'g1' } });
});

check('createGroupState appends a trimmed group and moves the workspace', () => {
  const current = { groups: [{ id: 'g0', name: 'Old' }], memberships: { 'ws-1': 'g0' } };
  const result = createGroupState(current, { name: '  New  ', workspaceId: 'ws-1' }, new Set(['ws-1']), 'g1');
  assert.deepEqual(result, {
    state: {
      groups: [{ id: 'g0', name: 'Old' }, { id: 'g1', name: 'New' }],
      memberships: { 'ws-1': 'g1' },
    },
    groupId: 'g1',
  });
  assert.deepEqual(current, { groups: [{ id: 'g0', name: 'Old' }], memberships: { 'ws-1': 'g0' } });
});

check('createGroupState can create an empty group', () => {
  const result = createGroupState({ groups: [], memberships: {} }, { name: 'Empty' }, new Set(['ws-1']), 'g1');
  assert.deepEqual(result.state, { groups: [{ id: 'g1', name: 'Empty' }], memberships: {} });
});

check('createGroupState rejects empty names and unknown workspaces', () => {
  rejects(() => createGroupState({ groups: [], memberships: {} }, { name: '   ' }, new Set(['ws-1']), 'g1'), 'group-name-required');
  rejects(() => createGroupState({ groups: [], memberships: {} }, { name: 'A', workspaceId: 'missing' }, new Set(['ws-1']), 'g1'), 'workspace-not-found');
});

check('renameGroupState renames in place and rejects bad groups/names', () => {
  const current = { groups: [{ id: 'g1', name: 'A' }, { id: 'g2', name: 'B' }], memberships: {} };
  const result = renameGroupState(current, { groupId: 'g2', name: '  Renamed ' });
  assert.deepEqual(result.state.groups, [{ id: 'g1', name: 'A' }, { id: 'g2', name: 'Renamed' }]);
  rejects(() => renameGroupState(current, { groupId: 'nope', name: 'X' }), 'group-not-found');
  rejects(() => renameGroupState(current, { groupId: 'g1', name: ' ' }), 'group-name-required');
});

check('moveWorkspaceState sets one membership, overwrites, and removes on null', () => {
  const current = { groups: [{ id: 'g1', name: 'A' }, { id: 'g2', name: 'B' }], memberships: { 'ws-2': 'g2' } };
  const toFirst = moveWorkspaceState(current, { workspaceId: 'ws-1', groupId: 'g1' }, new Set(['ws-1', 'ws-2']));
  assert.deepEqual(toFirst.state.memberships, { 'ws-2': 'g2', 'ws-1': 'g1' });
  const overwrite = moveWorkspaceState(toFirst.state, { workspaceId: 'ws-1', groupId: 'g2' }, new Set(['ws-1', 'ws-2']));
  assert.deepEqual(overwrite.state.memberships, { 'ws-2': 'g2', 'ws-1': 'g2' });
  const removed = moveWorkspaceState(overwrite.state, { workspaceId: 'ws-1', groupId: null }, new Set(['ws-1', 'ws-2']));
  assert.deepEqual(removed.state.memberships, { 'ws-2': 'g2' });
  rejects(() => moveWorkspaceState(current, { workspaceId: 'missing', groupId: 'g1' }, new Set(['ws-1'])), 'workspace-not-found');
  rejects(() => moveWorkspaceState(current, { workspaceId: 'ws-1', groupId: 'missing' }, new Set(['ws-1'])), 'group-not-found');
});

check('deleteGroupState removes the group and its memberships, keeping other groups', () => {
  const current = {
    groups: [{ id: 'g1', name: 'A' }, { id: 'g2', name: 'B' }],
    memberships: { 'ws-1': 'g1', 'ws-2': 'g2', 'ws-3': 'g1' },
  };
  const result = deleteGroupState(current, { groupId: 'g1' });
  assert.deepEqual(result.state, {
    groups: [{ id: 'g2', name: 'B' }],
    memberships: { 'ws-2': 'g2' },
  });
  rejects(() => deleteGroupState(current, { groupId: 'missing' }), 'group-not-found');
});

check('reorderGroupsState validates a full permutation and preserves memberships', () => {
  const current = {
    groups: [{ id: 'g1', name: 'A' }, { id: 'g2', name: 'B' }, { id: 'g3', name: 'C' }],
    memberships: { 'ws-1': 'g1' },
  };
  const result = reorderGroupsState(current, { groupIds: ['g3', 'g1', 'g2'] });
  assert.deepEqual(result.state.groups.map((group) => group.id), ['g3', 'g1', 'g2']);
  assert.deepEqual(result.state.memberships, { 'ws-1': 'g1' });
  rejects(() => reorderGroupsState(current, { groupIds: ['g3', 'g1'] }), 'group-order-invalid');
  rejects(() => reorderGroupsState(current, { groupIds: ['g3', 'g1', 'g1'] }), 'group-order-invalid');
  rejects(() => reorderGroupsState(current, { groupIds: ['g3', 'g1', 'nope'] }), 'group-order-invalid');
  rejects(() => reorderGroupsState(current, { groupIds: 'nope' }), 'group-order-invalid');
});

console.log(`\n${passed} workspace-groups state test(s) passed`);
