// Shared mock HeyPoint state for the static screens (Stage 4). No Supabase calls.
// One module-level list, so a delete on one screen shows up on every screen.
// Replace with useHeyPoints (backed by src/lib/api) when the screens go live.
import { useSyncExternalStore } from "react";

import { MOCK_CURRENT_USER_ID, mockHeyPoints } from "../lib/mockHeyPoints";
import type { HeyPoint } from "../types/heypoint";

let list: HeyPoint[] = mockHeyPoints;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setList(next: HeyPoint[]) {
  list = next;
  listeners.forEach((l) => l());
}

export function useMockHeyPoints(): HeyPoint[] {
  return useSyncExternalStore(subscribe, () => list);
}

export function useMockHeyPoint(id: string | undefined): HeyPoint | undefined {
  return useMockHeyPoints().find((h) => h.id === id);
}

/** HeyPoints the current user has collected (their inventory), newest first. */
export function useMockCollected(): HeyPoint[] {
  return useMockHeyPoints()
    .filter((h) => h.recipient_id === MOCK_CURRENT_USER_ID && h.collected_at && !h.hidden_for_recipient)
    .sort((a, b) => (b.collected_at ?? "").localeCompare(a.collected_at ?? ""));
}

/** Removes a HeyPoint from the mock list right away (trash has no confirm, per CLAUDE.md). */
export function removeMockHeyPoint(id: string) {
  setList(list.filter((h) => h.id !== id));
}
