import { memo, useEffect, useState } from "react";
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

// "Reply Notif Smiley" (Figma 614:5487): a speech bubble at the pin's upper right, for a reply I
// haven't opened. It sticks out above and to the right of the normal frame, so an unread marker
// gets a bigger frame: the pin moves down by BUBBLE_DROP and the frame grows by the same amount
// (the tip stays at the bottom), and the anchor moves left so the tip stays on the spot.
const BUBBLE = { left: 31.1, width: 39.1, height: 35.7 };
const BUBBLE_DROP = 6.6;
const UNREAD_FRAME = { width: 71, height: CREATED_FRAME.height + BUBBLE_DROP + 0.4 };
const UNREAD_ANCHOR = { x: CREATED_FRAME.width / 2 / UNREAD_FRAME.width, y: 1 };
// Keep redrawing the marker briefly after it changes, so the map takes a fresh snapshot.
const SETTLE_MS = 400;

type Props = {
  heypoint: HeyPoint;
  type: HeyPointMarkerType;
  /** A reply from the other person that I haven't opened: draws the speech bubble. */
  unread?: boolean;
  onSelect: (id: string) => void;
};

// The `image` prop did not draw on Apple Maps, so the pin is an <Image> child with a fixed
// size. A child view is snapshotted by the map, so tracksViewChanges stays true only until
// the images have loaded (and a moment after the bubble comes or goes), then goes false
// (which keeps the map fast).
function HeyPointMarkerBase({ heypoint, type, unread = false, onSelect }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [bubbleLoaded, setBubbleLoaded] = useState(false);
  const [settling, setSettling] = useState(true);
  useEffect(() => {
    setSettling(true);
    const t = setTimeout(() => setSettling(false), SETTLE_MS);
    return () => clearTimeout(t);
  }, [unread]);

  const pin = PINS[type];
  const art = "art" in pin ? pin.art : ({ position: "absolute", left: 0, top: 0, ...pin.frame } as const);
  return (
    <Marker
      coordinate={{ latitude: heypoint.lat, longitude: heypoint.lng }}
      anchor={unread ? UNREAD_ANCHOR : { x: 0.5, y: 1 }}
      tracksViewChanges={!loaded || (unread && !bubbleLoaded) || settling}
      onPress={() => onSelect(heypoint.id)}
    >
      {unread ? (
        <View style={UNREAD_FRAME}>
          <Image
            source={pin.source}
            style={{ ...art, top: art.top + BUBBLE_DROP }}
            onLoadEnd={() => setLoaded(true)}
          />
          <Image
            source={require("../../assets/markers/marker-reply-bubble.png")}
            style={{ position: "absolute", top: 0, ...BUBBLE }}
            onLoadEnd={() => setBubbleLoaded(true)}
          />
        </View>
      ) : (
        <View style={pin.frame}>
          <Image
            source={pin.source}
            style={"art" in pin ? pin.art : pin.frame}
            onLoadEnd={() => setLoaded(true)}
          />
        </View>
      )}
    </Marker>
  );
}

export const HeyPointMarker = memo(HeyPointMarkerBase);
