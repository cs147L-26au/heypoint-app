import { useMemo } from "react";
import { PixelRatio, Platform } from "react-native";
import { Circle, Polyline } from "react-native-maps";

import type { LocationCoords } from "../hooks/useLocation";
import { UNLOCK_RADIUS_M, circlePoints } from "../lib/geo";
import { colors } from "../theme";

// Figma's user marker is a cyan fill with an ink outline. "33" is 20% alpha.
const FILL = `${colors.cyan}33`;
const DASH = [8, 6];
// Android reads the dash pattern in raw pixels, not points, so scale it by screen density.
const ANDROID_DASH = DASH.map((v) => v * PixelRatio.get());

/**
 * Dashed circle showing how close you must be to open a HeyPoint. Render inside a MapView.
 * Google Maps on Android ignores lineDashPattern on a Circle, so there the outline is a
 * dashed Polyline ring and the Circle only draws the fill. Apple Maps dashes the Circle itself.
 */
export function UnlockCircle({ coords }: { coords: LocationCoords }) {
  const { latitude, longitude } = coords;
  const center = useMemo(() => ({ latitude, longitude }), [latitude, longitude]);
  const ring = useMemo(
    () => (Platform.OS === "android" ? circlePoints(center, UNLOCK_RADIUS_M) : []),
    [center],
  );

  if (Platform.OS !== "android") {
    return (
      <Circle
        center={center}
        radius={UNLOCK_RADIUS_M}
        strokeColor={colors.ink}
        strokeWidth={2}
        fillColor={FILL}
        lineDashPattern={DASH}
      />
    );
  }

  return (
    <>
      <Circle
        center={center}
        radius={UNLOCK_RADIUS_M}
        strokeColor="transparent"
        strokeWidth={0}
        fillColor={FILL}
      />
      <Polyline
        coordinates={ring}
        strokeColor={colors.ink}
        strokeWidth={2}
        lineCap="butt" // a round cap turns dashes into dots on Android
        lineDashPattern={ANDROID_DASH}
      />
    </>
  );
}
