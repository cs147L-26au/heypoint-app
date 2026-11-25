// Real HeyPoints from Supabase, for the signed-in user. Same shape as useMockHeyPoints
// (UseHeyPointsResult), so screens only change the import.
//
// One module-level store backs every screen, so sending, collecting or trashing on one screen
// shows up on the others right away. Collect and trash update the store first (so the pin
// changes the moment you tap) and undo it if saving fails. When a different person signs in,
// the store empties and reloads for them.
//
// TODO(Sprint 2, Derrick): this stands in for HeyPointsContext. Swap it for the context when
// that lands, or turn this into it; add Realtime there so new HeyPoints arrive without a refresh.
import { useEffect, useSyncExternalStore } from "react";

import { useSession } from "../context/SessionContext";
import * as api from "../lib/api/heypoints";
import type { HeyPoint, HeyPointList, NewHeyPoint, UseHeyPointsResult } from "../types/heypoint";

type Lists = Pick<UseHeyPointsResult, "undiscovered" | "collected" | "created">;
type State = Lists & { loading: boolean; error: string | null };
type Change = Partial<State> | ((s: State) => Partial<State>);

const empty: State = { undiscovered: [], collected: [], created: [], loading: false, error: null };
let state: State = empty;
/** Whose lists are in the store; null when nobody is signed in. */
let userId: string | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function set(change: Change) {
  state = { ...state, ...(typeof change === "function" ? change(state) : change) };
  listeners.forEach((l) => l());
}

/** Like set, but skipped if someone else signed in while a save was in flight. */
function setFor(me: string | null, change: Change) {
  if (me === userId) set(change);
}

const without = (list: HeyPoint[], id: string) => list.filter((h) => h.id !== id);

let inFlight: Promise<void> | null = null;

// A refresh that overlaps a collect, trash or send may fetch lists from before that save, and
// would undo it on screen (e.g. a collected pin flips back to "!"). These let load() spot that.
/** Goes up whenever a local change starts or finishes. */
let changeCount = 0;
/** Local changes still waiting on Supabase. */
let pendingChanges = 0;
/** A refresh was thrown away while changes were pending: run it again once they finish. */
let reloadWhenDone = false;

async function localChange<T>(work: () => Promise<T>): Promise<T> {
  pendingChanges++;
  changeCount++;
  try {
    return await work();
  } finally {
    pendingChanges--;
    changeCount++;
    if (pendingChanges === 0 && reloadWhenDone) {
      reloadWhenDone = false;
      void refreshHeyPoints();
    }
  }
}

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

async function load(): Promise<void> {
  const me = userId;
  if (!me) return;
  const startedAt = changeCount;
  set({ loading: true, error: null });
  try {
    const [undiscovered, collected, created] = await Promise.all([
      api.fetchUndiscovered(me),
      api.fetchCollected(me),
      api.fetchCreated(me),
    ]);
    // Someone else signed in while this was loading: drop the old user's lists.
    if (me !== userId) return;
    // A local change happened during the fetch, so these lists may be older than the store.
    if (startedAt !== changeCount || pendingChanges > 0) {
      if (pendingChanges > 0) {
        reloadWhenDone = true;
        set({ loading: false });
        return;
      }
      return load();
    }
    set({ undiscovered, collected, created, loading: false });
  } catch (e) {
    if (me !== userId) return;
    const error = e instanceof Error ? e.message : "Couldn't load HeyPoints";
    console.warn(error);
    set({ loading: false, error });
  }
}

/** Saves a new HeyPoint and adds it to my created list. Throws if saving fails. */
export function createHeyPoint(input: NewHeyPoint): Promise<HeyPoint> {
  const me = userId;
  return localChange(async () => {
    const heypoint = await api.createHeyPoint(input);
    setFor(me, (s) => ({ created: [heypoint, ...without(s.created, heypoint.id)] }));
    return heypoint;
  });
}

/** Shows it as collected right away, then saves. Puts it back on the map if saving fails. */
function collectHeyPoint(id: string): Promise<void> {
  const me = userId;
  const original = state.undiscovered.find((h) => h.id === id);
  return localChange(async () => {
    if (original) {
      const collectedNow = { ...original, collected_at: new Date().toISOString() };
      set((s) => ({ undiscovered: without(s.undiscovered, id), collected: [collectedNow, ...without(s.collected, id)] }));
    }
    try {
      const heypoint = await api.collectHeyPoint(id);
      // Swap in the saved row (it has the server's collected_at).
      setFor(me, (s) => ({ undiscovered: without(s.undiscovered, id), collected: [heypoint, ...without(s.collected, id)] }));
    } catch (e) {
      if (original) {
        setFor(me, (s) => ({ collected: without(s.collected, id), undiscovered: [original, ...without(s.undiscovered, id)] }));
      }
      throw e;
    }
  });
}

/** Hides it for my side only (sender for "created", recipient otherwise). Removed right away;
 *  put back if saving fails. No confirm. */
function deleteHeyPoint(id: string, list: HeyPointList): Promise<void> {
  const me = userId;
  const original = state[list].find((h) => h.id === id);
  return localChange(async () => {
    set((s) => ({ [list]: without(s[list], id) }));
    try {
      await api.hideHeyPoint(id, list === "created" ? "sender" : "recipient");
    } catch (e) {
      if (original) setFor(me, (s) => ({ [list]: [original, ...without(s[list], id)] }));
      throw e;
    }
  });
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
