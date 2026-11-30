import { memo, useState } from "react";
import { Image, View } from "react-native";
import { Marker } from "react-native-maps";

import type { HeyPoint } from "../types/heypoint";

export type HeyPointMarkerType = "undiscovered" | "discovered" | "created";

// require() lets Metro pick the @2x and @3x files. `frame` is the marker's size in points;
// `art` places the PNG inside it (defaults to filling the frame).
// The created PNG has padding round its bubble (40 pt wide, tip at y 63) but the smiley and
// "!" PNGs fill their canvas, so they are shrunk into the created pin's frame with their bubble
// at the same width and their tip at the same point. All three then look and anchor the same.
const CREATED_FRAME = { width: 57, height: 74 };
const PINS = {
  undiscovered: {
    source: require("../../assets/markers/marker-undiscovered.png"),
    frame: CREATED_FRAME,
    art: { position: "absolute", left: 8, top: 14.1, width: 40.2, height: 52.5 },
  },
  discovered: {
    source: require("../../assets/markers/marker-discovered.png"),
    frame: CREATED_FRAME,
    art: { position: "absolute", left: 8, top: 13.8, width: 40.2, height: 52.4 },
  },
  created: { source: require("../../assets/markers/marker-created.png"), frame: CREATED_FRAME },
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
      <View style={pin.frame}>
        <Image
          source={pin.source}
          style={"art" in pin ? pin.art : pin.frame}
          onLoadEnd={() => setLoaded(true)}
        />
      </View>
    </Marker>
  );
}

export const HeyPointMarker = memo(HeyPointMarkerBase);
