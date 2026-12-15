import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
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

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(here, '../packages/workspace-groups/client.js'), 'utf8');
let definition;
globalThis.window = {
  __ModuleLoader__: {
    load(value) {
      definition = value;
    },
  },
};
new Function('window', source)(globalThis.window);
assert.equal(definition.id, '@local/dsh-workspace-groups');

const React = {
  createElement: () => null,
  Fragment: Symbol('Fragment'),
  useState: () => [undefined, () => {}],
  useEffect: () => {},
  useRef: () => ({ current: null }),
};
const module = definition.factory((name) => {
  if (name === 'react') return React;
  throw new Error(`unexpected require: ${name}`);
});
assert.deepEqual(module.inject, ['slots', 'connection', 'locale', 'workspaces']);

const workspaceIds = new Set(['ws1', 'ws2']);
let hostState = { groups: [], memberships: {} };
let nextGroup = 1;

function hostCall(method, request) {
  try {
    if (method === 'state') {
      hostState = pruneState(hostState, workspaceIds);
      return { ok: true, value: hostState };
    }
    if (method === 'createGroup') {
      const result = createGroupState(hostState, request, workspaceIds, `g${nextGroup++}`);
      hostState = result.state;
      return { ok: true, value: { ...hostState, groupId: result.groupId } };
    }
    if (method === 'renameGroup') {
      hostState = renameGroupState(hostState, request).state;
      return { ok: true, value: hostState };
    }
    if (method === 'deleteGroup') {
      hostState = deleteGroupState(hostState, request).state;
      return { ok: true, value: hostState };
    }
    if (method === 'moveWorkspace') {
      hostState = moveWorkspaceState(hostState, request, workspaceIds).state;
      return { ok: true, value: hostState };
    }
    if (method === 'reorderGroups') {
      hostState = reorderGroupsState(hostState, request).state;
      return { ok: true, value: hostState };
    }
    throw new Error(`unexpected method: ${method}`);
  } catch (error) {
    if (error instanceof GroupError) return { ok: false, error: { code: error.code, message: error.message } };
    throw error;
  }
}

const calls = [];
const connection = {
  rpc: {
    async call(channel, endpoint, payload) {
      calls.push({ channel, endpoint, payload });
      const method = endpoint.slice('workspaceGroups/'.length);
      return { ok: true, value: hostCall(method, payload.args.request) };
    },
  },
};
const provided = {};
let registration = null;
const ctx = {
  locale: {
    bind: () => (key) => key,
    register: () => () => {},
  },
  effect: (fn) => {
    const dispose = fn();
    return typeof dispose === 'function' ? dispose : () => {};
  },
  provide: (name, value) => {
    provided[name] = value;
    return () => {};
  },
  on: () => {},
  slots: {
    inject: (name, callback) => callback(),
    register: (options, component) => {
      registration = { options, component };
      return () => {};
    },
  },
  get: (name) => (name === 'connection' ? connection : undefined),
};
ctx.connection = connection;

module.apply(ctx);
const service = provided.workspaceGroups;
assert.ok(service, 'client service was provided');
assert.deepEqual(registration.options, { name: 'shell.overlay', id: 'workspace-groups', order: 30 });
for (let i = 0; i < 20 && service.getSnapshot().status !== 'ready'; i += 1) {
  await new Promise((resolve) => setTimeout(resolve, 0));
}
assert.equal(service.getSnapshot().status, 'ready');
assert.deepEqual(service.getSnapshot().groups, []);
assert.equal(calls[0].endpoint, 'workspaceGroups/state');
assert.deepEqual(calls[0].payload, { args: { request: {} } });

await service.createGroup(' Group A ', 'ws1');
assert.deepEqual(service.getSnapshot().groups, [{ id: 'g1', name: 'Group A' }]);
assert.deepEqual(service.getSnapshot().memberships, { ws1: 'g1' });
await service.createGroup('Group B');
assert.equal(service.getSnapshot().groups.length, 2);
assert.equal(service.getSnapshot().memberships.ws1, 'g1');
assert.equal(service.openRenameDialog('g2'), true);
assert.equal(service.getSnapshot().dialog.kind, 'rename');
assert.equal(service.getSnapshot().dialog.initialName, 'Group B');
service.closeDialog();
assert.equal(service.getSnapshot().dialog, null);
await service.renameGroup('g2', 'Renamed');
assert.equal(service.getSnapshot().groups[1].name, 'Renamed');
await service.moveWorkspace('ws2', 'g2');
assert.equal(service.getSnapshot().memberships.ws2, 'g2');
await service.moveWorkspace('ws1', null);
assert.equal(service.getSnapshot().memberships.ws1, undefined);
await service.reorderGroups(['g2', 'g1']);
assert.deepEqual(service.getSnapshot().groups.map((group) => group.id), ['g2', 'g1']);
await assert.rejects(
  () => service.renameGroup('missing', 'X'),
  (error) => error.code === 'group-not-found',
);
assert.equal(service.getSnapshot().groups.length, 2);
assert.equal(service.openDeleteDialog('g2'), true);
assert.equal(service.getSnapshot().dialog.kind, 'delete');
service.closeDialog();
await service.deleteGroup('g2');
assert.deepEqual(service.getSnapshot().groups, [{ id: 'g1', name: 'Group A' }]);
assert.deepEqual(service.getSnapshot().memberships, {});

console.log('ok   client module registers shell.overlay#workspace-groups');
console.log('ok   client service provides workspaceGroups and syncs snapshot');
console.log('ok   group create/rename/move/reorder/delete RPC flows');
console.log('\nworkspace-groups client wiring test passed');
