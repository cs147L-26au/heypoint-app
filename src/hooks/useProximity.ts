import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";

import { UNLOCK_BUFFER_M, UNLOCK_RADIUS_M, distanceMeters } from "../lib/geo";
import type { HeyPoint } from "../types/heypoint";
import { useBadgeTarget } from "./useBadgeTarget";
import type { LocationCoords } from "./useLocation";

type Lists = { undiscovered: HeyPoint[]; collected: HeyPoint[]; created: HeyPoint[] };

const distanceTo = (coords: LocationCoords, h: HeyPoint) =>
  distanceMeters(coords, { latitude: h.lat, longitude: h.lng });

const openCard = (id: string) => router.push({ pathname: "/heypoint/[id]", params: { id } });

/**
 * Which pin is selected, which undiscovered pins are unlocked, and the "too far" popup state.
 * An undiscovered pin unlocks within UNLOCK_RADIUS_M and relocks only beyond
 * UNLOCK_RADIUS_M + UNLOCK_BUFFER_M, so GPS jitter at the edge doesn't flip it back and forth.
 */
export function useProximity(coords: LocationCoords | null, lists: Lists) {
  const { undiscovered, collected, created } = lists;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lockedId, setLockedId] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState<ReadonlySet<string>>(new Set());
  // Pins we have already judged once. A pin first judged while in range is unlocked silently:
  // the haptic is only for walking into range.
  const seen = useRef(new Set<string>());

  const badge = useBadgeTarget(coords, selectedId, lists);

  useEffect(() => {
    if (!coords) return;
    const next = new Set<string>();
    let walkedIn = false;
    for (const h of undiscovered) {
      const d = distanceTo(coords, h);
      const was = unlocked.has(h.id);
      if (d <= UNLOCK_RADIUS_M || (was && d <= UNLOCK_RADIUS_M + UNLOCK_BUFFER_M)) {
        next.add(h.id);
        if (!was && seen.current.has(h.id)) walkedIn = true;
      }
      seen.current.add(h.id);
    }
    if (walkedIn) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const changed = next.size !== unlocked.size || [...next].some((id) => !unlocked.has(id));
    if (changed) setUnlocked(next);
  }, [coords, undiscovered, unlocked]);

  // Tapping a pin selects it (for the distance badge). Collected and created pins always open;
  // an undiscovered one opens only when unlocked, otherwise the too-far popup shows.
  const handleSelect = (id: string) => {
    setSelectedId(id);
    const mine = collected.some((h) => h.id === id) || created.some((h) => h.id === id);
    if (mine || unlocked.has(id)) openCard(id);
    else setLockedId(id);
  };

  const lockedPin = lockedId ? undiscovered.find((h) => h.id === lockedId) : undefined;
  const locked =
    lockedPin && lockedId
      ? {
          meters: coords ? distanceTo(coords, lockedPin) : null,
          inRange: unlocked.has(lockedId),
          dismiss: () => setLockedId(null),
          open: () => {
            setLockedId(null);
            openCard(lockedId);
          },
        }
      : null;

  return { badge, handleSelect, clearSelection: () => setSelectedId(null), locked };
}
