import { useMemo } from "react";
import { Circle, PROVIDER_GOOGLE } from "react-native-maps";

import type { LocationCoords } from "../hooks/useLocation";
import { UNLOCK_RADIUS_M } from "../lib/geo";
import { MAP_PROVIDER } from "../lib/mapStyle";
import { colors } from "../theme";

// Figma's user marker is a cyan fill. "33" is 20% alpha.
const FILL = `${colors.cyan}33`;
// Blue outline on Google Maps, white on Apple Maps.
const STROKE = MAP_PROVIDER === PROVIDER_GOOGLE ? colors.blue : colors.white;

/**
 * Solid circle showing how close you must be to open a HeyPoint.
 * Render inside a MapView.
 */
export function UnlockCircle({ coords }: { coords: LocationCoords }) {
  const { latitude, longitude } = coords;
  const center = useMemo(() => ({ latitude, longitude }), [latitude, longitude]);

  return (
    <Circle
      center={center}
      radius={UNLOCK_RADIUS_M}
      strokeColor={STROKE}
      strokeWidth={2}
      fillColor={FILL}
    />
  );
}
