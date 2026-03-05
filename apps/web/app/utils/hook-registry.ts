import type { HookHandler, HookId } from '@tiller/shared';

const hooks = new Map<HookId, HookHandler[]>();

export const hookRegistry = {
  on(hookId: HookId, handler: HookHandler) {
    if (!hooks.has(hookId)) hooks.set(hookId, []);
    hooks.get(hookId)!.push(handler);
  },
  async call(hookId: HookId, ctx: Record<string, unknown>) {
    for (const handler of hooks.get(hookId) ?? []) {
      await handler(ctx);
    }
  },
};
