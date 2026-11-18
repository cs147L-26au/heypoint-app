import { memo, useState } from "react";
import { Image } from "react-native";
import { Marker } from "react-native-maps";

import type { HeyPoint } from "../types/heypoint";

export type HeyPointMarkerType = "undiscovered" | "discovered" | "created";

// require() lets Metro pick the @2x and @3x files. Sizes are each PNG's size in points.
const PINS = {
  undiscovered: { source: require("../../assets/markers/marker-undiscovered.png"), width: 57, height: 75 },
  discovered: { source: require("../../assets/markers/marker-discovered.png"), width: 60, height: 78 },
  created: { source: require("../../assets/markers/marker-created.png"), width: 57, height: 74 },
} as const;

type Props = {
  heypoint: HeyPoint;
  type: HeyPointMarkerType;
  onSelect: (id: string) => void;
};

// The `image` prop did not draw on Apple Maps, so the pin is an <Image> child with a fixed
// size. A child view is snapshotted by the map, so tracksViewChanges stays true only until
// the image has loaded, then goes false (it stays false afterwards, which keeps the map fast).
function HeyPointMarkerBase({ heypoint, type, onSelect }: Props) {
  const [loaded, setLoaded] = useState(false);
  const pin = PINS[type];
  return (
    <Marker
      coordinate={{ latitude: heypoint.lat, longitude: heypoint.lng }}
      anchor={{ x: 0.5, y: 1 }}
      tracksViewChanges={!loaded}
      onPress={() => onSelect(heypoint.id)}
    >
      <Image
        source={pin.source}
        style={{ width: pin.width, height: pin.height }}
        onLoadEnd={() => setLoaded(true)}
      />
    </Marker>
  );
}

export const HeyPointMarker = memo(HeyPointMarkerBase);
