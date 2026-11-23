// Real HeyPoints from Supabase, for the signed-in user. Same shape as useMockHeyPoints
// (UseHeyPointsResult), so screens only change the import.
//
// One module-level store backs every screen, so sending, collecting or trashing on one screen
// shows up on the others right away. Each action calls the API first, then updates the store.
// When a different person signs in, the store empties and reloads for them.
//
// TODO(Sprint 2, Derrick): this stands in for HeyPointsContext. Swap it for the context when
// that lands, or turn this into it; add Realtime there so new HeyPoints arrive without a refresh.
import { useEffect, useSyncExternalStore } from "react";

import { useSession } from "../context/SessionContext";
import * as api from "../lib/api/heypoints";
import type { HeyPoint, HeyPointList, NewHeyPoint, UseHeyPointsResult } from "../types/heypoint";

type Lists = Pick<UseHeyPointsResult, "undiscovered" | "collected" | "created">;
type State = Lists & { loading: boolean; error: string | null };

const empty: State = { undiscovered: [], collected: [], created: [], loading: false, error: null };
let state: State = empty;
/** Whose lists are in the store; null when nobody is signed in. */
let userId: string | null = null;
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

/** Empties the store and loads it for this user. Does nothing if it's already theirs. */
function setUser(id: string | null) {
  if (id === userId) return;
  userId = id;
  inFlight = null;
  set(empty);
  if (id) refreshHeyPoints();
}

/** Loads all three lists for the signed-in user. Screens call it on focus to pick up new ones. */
export function refreshHeyPoints(): Promise<void> {
  if (!userId) return Promise.resolve();
  // Several screens may ask at once (e.g. first load and the map's focus): share one request.
  inFlight ??= load().finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function load() {
  const me = userId;
  if (!me) return;
  set({ loading: true, error: null });
  try {
    const [undiscovered, collected, created] = await Promise.all([
      api.fetchUndiscovered(me),
      api.fetchCollected(me),
      api.fetchCreated(me),
    ]);
    // Someone else signed in while this was loading: drop the old user's lists.
    if (me !== userId) return;
    set({ undiscovered, collected, created, loading: false });
  } catch (e) {
    if (me !== userId) return;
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
  const { userId: signedIn } = useSession();

  // Load the first time any screen uses the hook, and again whenever a different person signs in.
  useEffect(() => {
    setUser(signedIn);
  }, [signedIn]);

  return { ...s, collectHeyPoint, deleteHeyPoint, createHeyPoint, refresh: refreshHeyPoints };
}
