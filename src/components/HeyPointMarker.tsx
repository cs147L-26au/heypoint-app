import { memo, useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, Platform, View } from "react-native";
import { Marker } from "react-native-maps";

import { addPinPop } from "../hooks/pinPopStore";
import { consumePopIn } from "../hooks/popInStore";
import type { HeyPoint } from "../types/heypoint";
import { CREATED_FRAME, PINS, POP_DELAY_MS, POP_MS, artStyle, popTransform, type PinType } from "./pinArt";

export type HeyPointMarkerType = PinType;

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
// Google Maps on Android draws a marker as a still picture, so animating the marker itself left
// it stuck invisible. There the marker stays hidden while a copy pops above the map (pinPopStore).
const POP_IN_MARKER = Platform.OS !== "android";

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

  // Pop-in, once, only for a just-collected smiley or a just-sent created pin.
  const [shouldPop] = useState(() => type !== "undiscovered" && consumePopIn(heypoint.id, type));
  // iPhone: the real marker is animated (not a copy), so it can't land anywhere but its spot.
  const [popping, setPopping] = useState(shouldPop && POP_IN_MARKER);
  // Android: hidden (native marker opacity, no snapshot needed) until the copy has popped.
  const [hidden, setHidden] = useState(shouldPop && !POP_IN_MARKER);
  useEffect(() => {
    if (!hidden) return;
    addPinPop({ lat: heypoint.lat, lng: heypoint.lng, type, onDone: () => setHidden(false) });
    // Once, on mount: `hidden` only starts true.
  }, []);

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

  const pin = PINS[type];
  const art = artStyle(type);
  return (
    <Marker
      coordinate={{ latitude: heypoint.lat, longitude: heypoint.lng }}
      anchor={unread ? UNREAD_ANCHOR : { x: 0.5, y: 1 }}
      tracksViewChanges={!loaded || (unread && !bubbleLoaded) || settling || popping}
      opacity={hidden ? 0 : 1}
      onPress={() => onSelect(heypoint.id)}
    >
      {unread ? (
        <View style={UNREAD_FRAME}>
          <Image source={pin.source} style={{ ...art, top: art.top + BUBBLE_DROP }} onLoadEnd={() => setLoaded(true)} />
          <Image
            source={require("../../assets/markers/marker-reply-bubble.png")}
            style={{ position: "absolute", top: 0, ...BUBBLE }}
            onLoadEnd={() => setBubbleLoaded(true)}
          />
        </View>
      ) : (
        <Animated.View style={[pin.frame, { transform: popTransform(pop) }]}>
          <Image source={pin.source} style={art} onLoadEnd={() => setLoaded(true)} />
        </Animated.View>
      )}
    </Marker>
  );
}

export const HeyPointMarker = memo(HeyPointMarkerBase);
