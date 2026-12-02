export const UNLOCK_RADIUS_M = 30;
/** A pin that unlocked stays unlocked until you are this much farther than UNLOCK_RADIUS_M (GPS jitter). */
export const UNLOCK_BUFFER_M = 5;

export type LatLng = { latitude: number; longitude: number };

const EARTH_RADIUS_M = 6371000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in meters (haversine). */
export function distanceMeters(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) *
      Math.cos(toRad(b.latitude)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Closed ring of points around a center, e.g. to draw a circle outline as a dashed polyline. */
export function circlePoints(
  center: LatLng,
  radiusM: number,
  steps = 72,
): LatLng[] {
  const dLat = radiusM / ((EARTH_RADIUS_M * Math.PI) / 180);
  const dLng = dLat / Math.cos(toRad(center.latitude));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (2 * Math.PI * i) / steps; // the last point repeats the first, closing the ring
    return {
      latitude: center.latitude + dLat * Math.sin(angle),
      longitude: center.longitude + dLng * Math.cos(angle),
    };
  });
}

/** "In range" within the unlock radius, "120 m away" (nearest 10 m) under 1 km, else "1.2 km away". */
export function formatDistance(m: number): string {
  if (m <= UNLOCK_RADIUS_M) return "In range";
  if (m < 995) return `${Math.round(m / 10) * 10} m away`;
  return `${(m / 1000).toFixed(1)} km away`;
}
