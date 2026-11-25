// Mock HeyPoints for the static screens. No Supabase calls.
// Sprint 2 replaces this hook with useHeyPoints from HeyPointsContext, which returns the
// same shape (UseHeyPointsResult in src/types/heypoint.ts), so screens only change the import.
//
// One module-level list backs every screen, so a change on one screen shows up on the others.
// It resets when the app reloads.
import { useSyncExternalStore } from "react";

import { mockHeyPoints } from "../lib/mockHeyPoints";
import { CURRENT_USER } from "../lib/testUsers";
import type { HeyPoint, HeyPointList, NewHeyPoint, UseHeyPointsResult } from "../types/heypoint";

let list: HeyPoint[] = mockHeyPoints;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function update(change: (current: HeyPoint[]) => HeyPoint[]) {
  list = change(list);
  listeners.forEach((l) => l());
}

const me = CURRENT_USER.id;
const newestFirst = (key: "created_at" | "collected_at") => (a: HeyPoint, b: HeyPoint) =>
  (b[key] ?? "").localeCompare(a[key] ?? "");

async function collectHeyPoint(id: string) {
  const now = new Date().toISOString();
  update((all) => all.map((h) => (h.id === id && !h.collected_at ? { ...h, collected_at: now } : h)));
}

/** Same as the API: hides it for my side only (sender for "created", recipient otherwise). No confirm. */
async function deleteHeyPoint(id: string, from: HeyPointList) {
  const flag = from === "created" ? "hidden_for_sender" : "hidden_for_recipient";
  update((all) => all.map((h) => (h.id === id ? { ...h, [flag]: true } : h)));
}

async function createHeyPoint(input: NewHeyPoint): Promise<HeyPoint> {
  const heypoint: HeyPoint = {
    ...input,
    id: `mock-hp-${Date.now()}`,
    created_at: new Date().toISOString(),
    collected_at: null,
    hidden_for_sender: false,
    hidden_for_recipient: false,
    reply_to_id: null,
  };
  update((all) => [heypoint, ...all]);
  return heypoint;
}

export function useMockHeyPoints(): UseHeyPointsResult {
  const all = useSyncExternalStore(subscribe, () => list);

  const toMe = all.filter((h) => h.recipient_id === me && !h.hidden_for_recipient);
  return {
    undiscovered: toMe.filter((h) => !h.collected_at).sort(newestFirst("created_at")),
    collected: toMe.filter((h) => h.collected_at).sort(newestFirst("collected_at")),
    created: all.filter((h) => h.sender_id === me && !h.hidden_for_sender).sort(newestFirst("created_at")),
    collectHeyPoint,
    deleteHeyPoint,
    createHeyPoint,
  };
}
