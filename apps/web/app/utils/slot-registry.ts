import type { SlotId } from '@tiller/shared';

const slots = new Map<SlotId, ReturnType<typeof shallowRef>[]>();

export const slotRegistry = {
  register(slotId: SlotId, component: ReturnType<typeof shallowRef>) {
    if (!slots.has(slotId)) slots.set(slotId, []);
    slots.get(slotId)!.push(component);
  },
  get(slotId: SlotId) {
    return slots.get(slotId) ?? [];
  },
};
