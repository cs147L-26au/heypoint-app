// Which HeyPoint photos are the most likely to be opened first, so the loading screen can get just
// those ready and let the rest download in the background.
import { distanceMeters, type LatLng } from "./geo";
import type { HeyPoint } from "../types/heypoint";

/** How many of each list are "priority". */
export const PRIORITY_COUNTS = { undiscovered: 6, collected: 6, created: 3 } as const;

type Lists = { undiscovered: HeyPoint[]; collected: HeyPoint[]; created: HeyPoint[] };

const time = (iso: string | null) => (iso ? Date.parse(iso) : 0);
const withPhoto = (list: HeyPoint[]) => list.filter((h) => h.image_url);

/**
 * priority: the nearest undiscovered pins (newest first when there's no position), the most recently
 * collected, and the newest I sent. rest: every other photo. No address appears twice.
 */
export function splitImages(lists: Lists, position: LatLng | null): { priority: string[]; rest: string[] } {
  const pins = withPhoto(lists.undiscovered);
  const nearest = position
    ? [...pins].sort(
        (a, b) =>
          distanceMeters(position, { latitude: a.lat, longitude: a.lng }) -
          distanceMeters(position, { latitude: b.lat, longitude: b.lng }),
      )
    : [...pins].sort((a, b) => time(b.created_at) - time(a.created_at));
  const newestCollected = [...withPhoto(lists.collected)].sort((a, b) => time(b.collected_at) - time(a.collected_at));
  const newestCreated = [...withPhoto(lists.created)].sort((a, b) => time(b.created_at) - time(a.created_at));

  const priority = new Set<string>();
  for (const h of nearest.slice(0, PRIORITY_COUNTS.undiscovered)) priority.add(h.image_url as string);
  for (const h of newestCollected.slice(0, PRIORITY_COUNTS.collected)) priority.add(h.image_url as string);
  for (const h of newestCreated.slice(0, PRIORITY_COUNTS.created)) priority.add(h.image_url as string);

  const rest = new Set<string>();
  for (const h of [...pins, ...withPhoto(lists.collected), ...withPhoto(lists.created)]) {
    if (!priority.has(h.image_url as string)) rest.add(h.image_url as string);
  }
  return { priority: [...priority], rest: [...rest] };
}
