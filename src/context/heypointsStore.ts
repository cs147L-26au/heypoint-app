// The HeyPoints store behind HeyPointsContext: the signed-in user's three lists, kept in one
// place so sending, collecting or trashing on one screen shows up on the others right away.
// Collect and trash update the store first (the pin changes the moment you tap) and undo it if
// saving fails. Refreshes and Realtime rows never overwrite a save that's still in flight.
import * as api from "../lib/api/heypoints";
import { hasUnreadReplies, markedRead } from "../lib/unreadReplies";
import type { HeyPoint, HeyPointList, NewHeyPoint, UseHeyPointsResult } from "../types/heypoint";

type Lists = Pick<UseHeyPointsResult, "undiscovered" | "collected" | "created">;
/** `loaded`: the first load for this user has finished, whether it worked or failed. */
export type StoreState = Lists & { loading: boolean; loaded: boolean; error: string | null };
type Change = Partial<StoreState> | ((s: StoreState) => Partial<StoreState>);

const empty: StoreState = { undiscovered: [], collected: [], created: [], loading: false, loaded: false, error: null };
let state: StoreState = empty;
/** Whose lists are in the store; null when nobody is signed in. */
let userId: string | null = null;
const listeners = new Set<() => void>();

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
export const getState = () => state;

function set(change: Change) {
  state = { ...state, ...(typeof change === "function" ? change(state) : change) };
  listeners.forEach((l) => l());
}
/** Like set, but skipped if someone else signed in while a save was in flight. */
function setFor(me: string | null, change: Change) {
  if (me === userId) set(change);
}

const without = (list: HeyPoint[], id: string) => list.filter((h) => h.id !== id);
/** Replaces the row where it already is, or adds it at the top. */
const upsert = (list: HeyPoint[], row: HeyPoint) =>
  list.some((h) => h.id === row.id) ? list.map((h) => (h.id === row.id ? row : h)) : [row, ...list];

let inFlight: Promise<void> | null = null;
// A refresh that overlaps a collect, trash, send or Realtime row may hold lists from before it,
// and would undo it on screen (a collected pin flips back to "!"). These let load() spot that.
/** Goes up whenever the lists change locally, or a save starts or finishes. */
let changeCount = 0;
/** HeyPoints with a save still waiting on Supabase (null id = a send). */
const pending: (string | null)[] = [];
/** Something was skipped while saves were pending: reload once they finish. */
let reloadWhenDone = false;

async function localChange<T>(id: string | null, work: () => Promise<T>): Promise<T> {
  pending.push(id);
  changeCount++;
  try {
    return await work();
  } finally {
    pending.splice(pending.indexOf(id), 1);
    changeCount++;
    if (pending.length === 0 && reloadWhenDone) {
      reloadWhenDone = false;
      void refreshHeyPoints();
    }
  }
}

/** Empties the store and loads it for this user. Does nothing if it's already theirs. */
export function setUser(id: string | null) {
  if (id === userId) return;
  userId = id;
  inFlight = null;
  reloadWhenDone = false;
  set(empty);
  if (id) void refreshHeyPoints();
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
    if (me !== userId) return; // someone else signed in meanwhile
    // The lists changed during the fetch, so these may be older than the store.
    if (startedAt !== changeCount || pending.length > 0) {
      if (pending.length === 0) return load();
      reloadWhenDone = true;
      set({ loading: false });
      return;
    }
    set({ undiscovered, collected, created, loading: false, loaded: true });
  } catch (e) {
    if (me !== userId) return;
    const error = e instanceof Error ? e.message : "Couldn't load HeyPoints";
    console.warn(error);
    set({ loading: false, loaded: true, error });
  }
}

/** Puts a row from Realtime in the right list (or takes it out if it's hidden for me). */
export function applyRemoteRow(row: HeyPoint) {
  const me = userId;
  if (!me) return;
  // My own save on this HeyPoint is still in flight: its result wins; reload after it.
  if (pending.includes(row.id)) {
    reloadWhenDone = true;
    return;
  }
  changeCount++;
  set((s) => {
    const next: Partial<StoreState> = {};
    if (row.recipient_id === me) {
      next.undiscovered = without(s.undiscovered, row.id);
      next.collected = without(s.collected, row.id);
      if (!row.hidden_for_recipient) {
        if (row.collected_at) next.collected = upsert(next.collected, row);
        else next.undiscovered = upsert(next.undiscovered, row);
      }
    }
    if (row.sender_id === me) {
      next.created = row.hidden_for_sender ? without(s.created, row.id) : upsert(s.created, row);
    }
    return next;
  });
}

/** Saves a new HeyPoint and adds it to my created list. Throws if saving fails. */
export function createHeyPoint(input: NewHeyPoint): Promise<HeyPoint> {
  const me = userId;
  return localChange(null, async () => {
    const heypoint = await api.createHeyPoint(input);
    setFor(me, (s) => ({ created: upsert(s.created, heypoint) }));
    return heypoint;
  });
}

/** Saves new text or photo for a HeyPoint I sent and updates my created list. Throws on failure;
 *  if it was collected meanwhile, the lists reload so the card shows that. */
export function editHeyPoint(id: string, changes: api.HeyPointEdits): Promise<HeyPoint> {
  const me = userId;
  return localChange(id, async () => {
    try {
      const heypoint = await api.updateHeyPoint(id, changes);
      setFor(me, (s) => ({ created: upsert(s.created, heypoint) }));
      return heypoint;
    } catch (e) {
      reloadWhenDone = true;
      throw e;
    }
  });
}

/** Shows it as collected right away, then saves. Puts it back on the map if saving fails. */
export function collectHeyPoint(id: string): Promise<void> {
  const me = userId;
  const original = state.undiscovered.find((h) => h.id === id);
  return localChange(id, async () => {
    if (original) {
      const collectedNow = { ...original, collected_at: new Date().toISOString() };
      set((s) => ({ undiscovered: without(s.undiscovered, id), collected: [collectedNow, ...without(s.collected, id)] }));
    }
    try {
      const heypoint = await api.collectHeyPoint(id); // has the server's collected_at
      setFor(me, (s) => ({ undiscovered: without(s.undiscovered, id), collected: upsert(s.collected, heypoint) }));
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
export function deleteHeyPoint(id: string, list: HeyPointList): Promise<void> {
  const me = userId;
  const original = state[list].find((h) => h.id === id);
  return localChange(id, async () => {
    set((s) => ({ [list]: without(s[list], id) }));
    try {
      await api.hideHeyPoint(id, list === "created" ? "sender" : "recipient");
    } catch (e) {
      if (original) setFor(me, (s) => ({ [list]: [original, ...without(s[list], id)] }));
      throw e;
    }
  });
}

/** The bubble clears right away; then my side's read time is saved. If saving fails it stays
 *  cleared until the next reload (putting it back would make an open thread retry forever). */
export function markRepliesRead(id: string): Promise<void> {
  const me = userId;
  const row = [...state.collected, ...state.created].find((h) => h.id === id);
  if (!me || !row || !hasUnreadReplies(row, me)) return Promise.resolve();
  return localChange(id, async () => {
    const read = markedRead(row, me);
    set((s) => ({
      collected: s.collected.map((h) => (h.id === id ? read : h)),
      created: s.created.map((h) => (h.id === id ? read : h)),
    }));
    await api.markRepliesRead(id);
  });
}
