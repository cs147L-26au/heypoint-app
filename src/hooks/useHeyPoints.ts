// Real HeyPoints from Supabase, for the current test user. Same shape as useMockHeyPoints
// (UseHeyPointsResult), so screens only change the import.
//
// One module-level store backs every screen, so sending, collecting or trashing on one screen
// shows up on the others right away. Each action calls the API first, then updates the store.
//
// TODO(Sprint 2, Derrick): this stands in for HeyPointsContext. Swap it for the context when
// that lands, or turn this into it; add Realtime there so new HeyPoints arrive without a refresh.
import { useEffect, useSyncExternalStore } from "react";

import * as api from "../lib/api/heypoints";
import { seedDemoHeyPoints } from "../lib/api/seed";
import { demoHeyPoints } from "../lib/demoHeyPoints";
import { CURRENT_USER } from "../lib/testUsers";
import type { HeyPoint, HeyPointList, NewHeyPoint, UseHeyPointsResult } from "../types/heypoint";

type Lists = Pick<UseHeyPointsResult, "undiscovered" | "collected" | "created">;
type State = Lists & { loading: boolean; error: string | null };

let state: State = { undiscovered: [], collected: [], created: [], loading: false, error: null };
let loaded = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function set(change: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof change === "function" ? change(state) : change) };
  listeners.forEach((l) => l());
}

const without = (list: HeyPoint[], id: string) => list.filter((h) => h.id !== id);

let inFlight: Promise<void> | null = null;

/** Loads all three lists for the current user. Screens call it on focus to pick up new ones. */
export function refreshHeyPoints(): Promise<void> {
  loaded = true;
  // Several screens may ask at once (e.g. first load and the map's focus): share one request.
  inFlight ??= load().finally(() => {
    inFlight = null;
  });
  return inFlight;
}

let seeded = false;

async function load() {
  const me = CURRENT_USER.id;
  set({ loading: true, error: null });
  // Development only, once per app launch: make sure the demo HeyPoints exist.
  if (__DEV__ && !seeded) {
    seeded = true;
    await seedDemoHeyPoints(demoHeyPoints()).catch((e) => console.warn(e instanceof Error ? e.message : e));
  }
  try {
    const [undiscovered, collected, created] = await Promise.all([
      api.fetchUndiscovered(me),
      api.fetchCollected(me),
      api.fetchCreated(me),
    ]);
    set({ undiscovered, collected, created, loading: false });
  } catch (e) {
    const error = e instanceof Error ? e.message : "Couldn't load HeyPoints";
    console.warn(error);
    set({ loading: false, error });
  }
}

/** Saves a new HeyPoint and adds it to my created list. Throws if saving fails. */
export async function createHeyPoint(input: NewHeyPoint): Promise<HeyPoint> {
  const heypoint = await api.createHeyPoint(input);
  set((s) => ({ created: [heypoint, ...without(s.created, heypoint.id)] }));
  return heypoint;
}

async function collectHeyPoint(id: string) {
  const heypoint = await api.collectHeyPoint(id);
  set((s) => ({ undiscovered: without(s.undiscovered, id), collected: [heypoint, ...without(s.collected, id)] }));
}

/** Hides it for my side only (sender for "created", recipient otherwise). No confirm. */
async function deleteHeyPoint(id: string, list: HeyPointList) {
  await api.hideHeyPoint(id, list === "created" ? "sender" : "recipient");
  set((s) => ({ [list]: without(s[list], id) }));
}

export type UseHeyPointsState = UseHeyPointsResult & {
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export function useHeyPoints(): UseHeyPointsState {
  const s = useSyncExternalStore(subscribe, () => state);

  // Load once, the first time any screen uses the hook.
  useEffect(() => {
    if (!loaded) refreshHeyPoints();
  }, []);

  return { ...s, collectHeyPoint, deleteHeyPoint, createHeyPoint, refresh: refreshHeyPoints };
}
