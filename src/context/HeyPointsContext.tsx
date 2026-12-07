// The signed-in user's HeyPoints, for every screen. Wrap the app in HeyPointsProvider inside
// SessionProvider (src/app/_layout.tsx); read it with useHeyPoints().
//
// The lists live in ./heypointsStore. This provider loads them for whoever is signed in, keeps
// them live with Supabase Realtime (a HeyPoint sent from another phone appears without a refresh),
// and looks up names for cards.
import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";

import { subscribeToHeyPoints } from "../lib/api/realtime";
import type { UseHeyPointsResult } from "../types/heypoint";
import * as store from "./heypointsStore";
import { useSession } from "./SessionContext";
import { useNames } from "./useNames";

export type HeyPointsState = UseHeyPointsResult & {
  loading: boolean;
  /** The first load has finished (it worked or failed): the loading screen waits for this. */
  loaded: boolean;
  error: string | null;
  /** Reloads all three lists. Screens call it on focus as a backup to Realtime. */
  refresh: () => Promise<void>;
  /** Saves new text or photo for a HeyPoint I sent, until it's collected. Throws on failure. */
  editHeyPoint: typeof store.editHeyPoint;
  /** Display name for a user id, or "Someone" while it loads. */
  nameFor: (id: string) => string;
  avatarFor: (id: string) => string | null;
};

const HeyPointsContext = createContext<HeyPointsState | null>(null);

export function HeyPointsProvider({ children }: { children: ReactNode }) {
  const { userId } = useSession();
  const s = useSyncExternalStore(store.subscribe, store.getState);

  // Empty the lists and load them again whenever a different person signs in (or out).
  useEffect(() => {
    store.setUser(userId);
  }, [userId]);

  // Live updates while signed in; stopped on sign-out or when the user changes.
  useEffect(() => {
    if (!userId) return;
    return subscribeToHeyPoints(userId, store.applyRemoteRow);
  }, [userId]);

  const { nameFor, avatarFor } = useNames(userId, s.undiscovered, s.collected, s.created);

  const value = useMemo<HeyPointsState>(
    () => ({
      ...s,
      collectHeyPoint: store.collectHeyPoint,
      deleteHeyPoint: store.deleteHeyPoint,
      createHeyPoint: store.createHeyPoint,
      editHeyPoint: store.editHeyPoint,
      markRepliesRead: store.markRepliesRead,
      refresh: store.refreshHeyPoints,
      nameFor,
      avatarFor,
    }),
    [s, nameFor, avatarFor],
  );

  return <HeyPointsContext.Provider value={value}>{children}</HeyPointsContext.Provider>;
}

export function useHeyPoints(): HeyPointsState {
  const value = useContext(HeyPointsContext);
  if (!value) throw new Error("useHeyPoints must be used inside HeyPointsProvider (src/app/_layout.tsx)");
  return value;
}
