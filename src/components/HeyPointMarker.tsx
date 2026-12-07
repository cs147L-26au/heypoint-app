import { memo, useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, View } from "react-native";
import { Marker } from "react-native-maps";

import { consumePopIn } from "../hooks/popInStore";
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
// A just-collected smiley (or a just-sent pin) pops up from its tip: waits for the card to close, then stretches tall,
// squashes as it lands and settles (one 0..1 clock). The pin's art leaves room in its frame, so
// the stretch isn't clipped.
// All three pins have their tip at y 63 of the 74 pt frame (see above).
const TIP_OFFSET = 63 - CREATED_FRAME.height / 2;
const POP_DELAY_MS = 250;
const POP_MS = 500;
const POP_T = [0, 0.45, 0.7, 1];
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

  // Pop-in: `pop` runs 0 -> 1 once, only for a just-collected smiley or a just-sent created pin. The real
  // marker is animated (not a copy), so it can't land anywhere but its normal spot.
  const [popping, setPopping] = useState(() => type !== "undiscovered" && consumePopIn(heypoint.id, type));
  const pop = useRef(new Animated.Value(popping ? 0 : 1)).current;
  useEffect(() => {
    if (!popping || !loaded) return;
    Animated.sequence([
      Animated.delay(POP_DELAY_MS),
      Animated.timing(pop, { toValue: 1, duration: POP_MS, easing: Easing.linear, useNativeDriver: false }),
    ]).start(() => setPopping(false));
  }, [popping, loaded, pop]);
  useEffect(() => {
    setSettling(true); // redraw a little after the pop ends so the map keeps the final picture
    const t = setTimeout(() => setSettling(false), SETTLE_MS);
    return () => clearTimeout(t);
  }, [popping]);
  const popStyle = {
    transform: [
      { translateY: TIP_OFFSET }, // scale about the tip, not the frame centre
      { scaleX: pop.interpolate({ inputRange: POP_T, outputRange: [0, 0.88, 1.1, 1] }) },
      { scaleY: pop.interpolate({ inputRange: POP_T, outputRange: [0, 1.15, 0.92, 1] }) },
      { translateY: -TIP_OFFSET },
    ],
  };

  const pin = PINS[type];
  const art = "art" in pin ? pin.art : ({ position: "absolute", left: 0, top: 0, ...pin.frame } as const);
  return (
    <Marker
      coordinate={{ latitude: heypoint.lat, longitude: heypoint.lng }}
      anchor={unread ? UNREAD_ANCHOR : { x: 0.5, y: 1 }}
      tracksViewChanges={!loaded || (unread && !bubbleLoaded) || settling || popping}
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
        <Animated.View style={[pin.frame, popStyle]}>
          <Image
            source={pin.source}
            style={"art" in pin ? pin.art : pin.frame}
            onLoadEnd={() => setLoaded(true)}
          />
        </Animated.View>
      )}
    </Marker>
  );
}

export const HeyPointMarker = memo(HeyPointMarkerBase);
