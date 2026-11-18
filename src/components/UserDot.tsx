import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Marker } from "react-native-maps";

import type { LocationCoords } from "../hooks/useLocation";
import { colors } from "../theme";

const SIZE = 18;

/**
 * Our own "you are here" dot (cyan fill, ink outline, as in Figma). Used on Android so we can
 * skip Google's built-in dot, which always draws an accuracy circle under the unlock circle.
 * Render inside a MapView.
 */
export function UserDot({ coords }: { coords: LocationCoords }) {
  // Android needs to keep redrawing a custom marker view until it has been laid out once.
  const [tracking, setTracking] = useState(true);

  return (
    <Marker
      coordinate={{ latitude: coords.latitude, longitude: coords.longitude }}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={tracking}
      zIndex={1}
    >
      <View style={styles.dot} onLayout={() => setTracking(false)} />
    </Marker>
  );
}

const styles = StyleSheet.create({
  dot: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.cyan,
    borderWidth: 2,
    borderColor: colors.white,
  },
});
