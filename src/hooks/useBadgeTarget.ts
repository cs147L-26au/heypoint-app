import { useMemo } from "react";

import { distanceMeters } from "../lib/geo";
import type { HeyPoint } from "../types/heypoint";
import type { LocationCoords } from "./useLocation";

export type BadgeTarget = { meters: number; label: string };

/**
 * Distance to the selected HeyPoint, or to the nearest undiscovered one if nothing is
 * selected. null without a location or without any HeyPoints.
 */
export function useBadgeTarget(
  coords: LocationCoords | null,
  selectedId: string | null,
  lists: { undiscovered: HeyPoint[]; collected: HeyPoint[]; created: HeyPoint[] },
): BadgeTarget | null {
  const { undiscovered, collected, created } = lists;
  return useMemo(() => {
    if (!coords) return null;
    const from = { latitude: coords.latitude, longitude: coords.longitude };
    const meters = (h: HeyPoint) => distanceMeters(from, { latitude: h.lat, longitude: h.lng });

    const selected = selectedId
      ? [...undiscovered, ...collected, ...created].find((h) => h.id === selectedId)
      : undefined;
    if (selected) return { meters: meters(selected), label: "Selected HeyPoint" };

    if (undiscovered.length === 0) return null;
    return { meters: Math.min(...undiscovered.map(meters)), label: "Nearest HeyPoint" };
  }, [coords, selectedId, undiscovered, collected, created]);
}
