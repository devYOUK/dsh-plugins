import { randomUUID } from 'node:crypto';
import { Service } from '@deepseek-ai/cordis';
import { TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import { defineDomain } from '@deepseek-ai/dsh-storage-domain';
import { z } from 'zod';
import {
  GroupError,
  createGroupState,
  deleteGroupState,
  moveWorkspaceState,
  normalizeState,
  pruneState,
  renameGroupState,
  reorderGroupsState,
} from './state.js';

const DOMAIN_NAME = 'workspace_groups';
const REMOTE_METHODS = ['state', 'createGroup', 'renameGroup', 'deleteGroup', 'moveWorkspace', 'reorderGroups'];

const stateSchema = z.object({
  groups: z.array(z.object({
    id: z.string(),
    name: z.string(),
  })),
  memberships: z.record(z.string(), z.string()),
});

const domainSpec = defineDomain({
  name: DOMAIN_NAME,
  version: 1,
  tables: {},
  global: {
    schema: stateSchema,
    initial: { groups: [], memberships: {} },
  },
});

function sameState(left, right) {
  if (left.groups.length !== right.groups.length) return false;
  for (let index = 0; index < left.groups.length; index += 1) {
    const a = left.groups[index];
    const b = right.groups[index];
    if (a.id !== b.id || a.name !== b.name) return false;
  }
  const leftEntries = Object.entries(left.memberships);
  const rightEntries = Object.entries(right.memberships);
  if (leftEntries.length !== rightEntries.length) return false;
  for (const [workspaceId, groupId] of leftEntries) {
    if (right.memberships[workspaceId] !== groupId) return false;
  }
  return true;
}

function failure(error) {
  if (error instanceof GroupError) {
    return { ok: false, error: { code: error.code, message: error.message } };
  }
  return { ok: false, error: { code: 'storage-error', message: String((error && error.message) || error) } };
}

/**
 * Host half of workspace grouping. Groups, their order, and workspace
 * memberships live in the schema-checked storage domain; every operation is
 * serialized so read-modify-write transitions cannot lose updates.
 */
class WorkspaceGroupsService extends TypertRemoteService {
  static inject = ['storageDomain', 'workspaceRegistry'];

  constructor(ctx) {
    super(ctx, 'workspaceGroups');
    this.domain = undefined;
    this.opening = undefined;
    this.queue = Promise.resolve();
  }

  async [Service.init]() {
    this.opening = (async () => {
      const domain = await this.ctx.storageDomain.open(domainSpec);
      this.domain = domain;
      this.ctx.effect(() => () => domain.close(), 'workspace-groups: close storage domain');
      return domain;
    })();
    await this.opening;
  }

  async ready() {
    if (this.domain !== undefined) return this.domain;
    if (this.opening === undefined) throw new Error('workspace-groups storage is not open');
    await this.opening;
    if (this.domain === undefined) throw new Error('workspace-groups storage is not open');
    return this.domain;
  }

  serial(task) {
    const next = this.queue.then(task, task);
    this.queue = next.then(() => undefined, () => undefined);
    return next;
  }

  workspaceIds() {
    const list = this.ctx.workspaceRegistry.list();
    return new Set(list.map((workspace) => String(workspace.id)));
  }

  async readState() {
    const domain = await this.ready();
    const raw = normalizeState(domain.global.get());
    const next = pruneState(raw, this.workspaceIds());
    if (!sameState(raw, next)) await domain.global.set(next);
    return next;
  }

  async mutate(operation) {
    return this.serial(async () => {
      const domain = await this.ready();
      const current = await this.readState();
      const result = operation(current, this.workspaceIds());
      await domain.global.set(result.state);
      return {
        ...result.state,
        ...(result.groupId === undefined ? {} : { groupId: result.groupId }),
      };
    });
  }

  async state(request) {
    try {
      return { ok: true, value: await this.serial(() => this.readState()) };
    } catch (error) {
      return failure(error);
    }
  }

  async createGroup(request) {
    try {
      const value = await this.mutate((current, workspaceIds) => {
        const groupId = `grp-${randomUUID()}`;
        return createGroupState(current, request, workspaceIds, groupId);
      });
      return { ok: true, value };
    } catch (error) {
      return failure(error);
    }
  }

  async renameGroup(request) {
    try {
      const value = await this.mutate((current) => renameGroupState(current, request));
      return { ok: true, value };
    } catch (error) {
      return failure(error);
    }
  }

  async deleteGroup(request) {
    try {
      const value = await this.mutate((current) => deleteGroupState(current, request));
      return { ok: true, value };
    } catch (error) {
      return failure(error);
    }
  }

  async moveWorkspace(request) {
    try {
      const value = await this.mutate((current, workspaceIds) => moveWorkspaceState(current, request, workspaceIds));
      return { ok: true, value };
    } catch (error) {
      return failure(error);
    }
  }

  async reorderGroups(request) {
    try {
      const value = await this.mutate((current) => reorderGroupsState(current, request));
      return { ok: true, value };
    } catch (error) {
      return failure(error);
    }
  }
}

// Plain-JS service methods are declared the same way as git-branch-pill's
// stats method: the gateway reads this descriptor off the prototype.
Object.defineProperty(WorkspaceGroupsService.prototype, '@deepseek-ai/dsh-typert-protocol/remote-methods', {
  configurable: true,
  value: Object.freeze({
    version: 1,
    methods: Object.freeze(REMOTE_METHODS.map((method) => Object.freeze({
      method,
      invocation: Object.freeze({ kind: 'direct' }),
    }))),
  }),
});

export default WorkspaceGroupsService;
export const inject = ['storageDomain', 'workspaceRegistry'];
