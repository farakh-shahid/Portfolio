"use client";

import { useSyncExternalStore } from "react";

/**
 * Open/closed state of the Theme studio drawer, shared between the button in the top bar
 * and the drawer itself (they live in different parts of the tree).
 */
let open = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const studio = {
  set(v: boolean) {
    if (v === open) return;
    open = v;
    emit();
  },
  toggle() {
    studio.set(!open);
  },
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useStudioOpen(): boolean {
  return useSyncExternalStore(subscribe, () => open, () => false);
}
