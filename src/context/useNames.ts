// Names and avatars for everyone on my HeyPoints, for "From: name" and "To: name".
// Used by HeyPointsProvider only. Each profile is fetched once and kept until the user changes.
import { useCallback, useEffect, useRef, useState } from "react";

import { fetchProfiles } from "../lib/api/profiles";
import type { HeyPoint, Profile } from "../types/heypoint";

/** Shown while a name is loading, or if that person has no profile. */
export const UNKNOWN_NAME = "Someone";

export function useNames(
  userId: string | null,
  undiscovered: HeyPoint[],
  collected: HeyPoint[],
  created: HeyPoint[],
) {
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  /** Ids already asked for, so the same person isn't fetched twice. */
  const requested = useRef(new Set<string>());

  // A different person signed in: start over.
  useEffect(() => {
    requested.current = new Set();
    setProfiles({});
  }, [userId]);

  // Fetch anyone on my lists we haven't asked about yet.
  useEffect(() => {
    if (!userId) return;
    const ids = new Set<string>();
    for (const list of [undiscovered, collected, created]) {
      for (const h of list) ids.add(h.sender_id).add(h.recipient_id);
    }
    const missing = [...ids].filter((id) => !requested.current.has(id));
    if (missing.length === 0) return;
    missing.forEach((id) => requested.current.add(id));
    const forUser = requested.current;
    fetchProfiles(missing)
      .then((rows) => {
        if (forUser !== requested.current) return; // user changed meanwhile
        setProfiles((p) => ({ ...p, ...Object.fromEntries(rows.map((r) => [r.id, r])) }));
      })
      .catch((e) => {
        // Let the next change try these again.
        missing.forEach((id) => forUser.delete(id));
        console.warn(e instanceof Error ? e.message : e);
      });
  }, [userId, undiscovered, collected, created]);

  const nameFor = useCallback(
    (id: string) => profiles[id]?.display_name || profiles[id]?.username || UNKNOWN_NAME,
    [profiles],
  );
  const avatarFor = useCallback((id: string) => profiles[id]?.avatar_url ?? null, [profiles]);
  return { nameFor, avatarFor };
}
