// The map pins' art and the pop-in animation, shared by HeyPointMarker (the real marker) and
// PinPopEffect (the copy that pops above the map on Android).
import type { Animated } from "react-native";

export type PinType = "undiscovered" | "discovered" | "created";

// require() lets Metro pick the @2x and @3x files. `frame` is the marker's size in points;
// `art` places the PNG inside it (defaults to filling the frame).
// The created PNG has padding round its bubble (40 pt wide, tip at y 63) but the smiley and
// "!" PNGs fill their canvas, so they are shrunk into the created pin's frame with their bubble
// at the same width and their tip at the same point. All three then look and anchor the same.
export const CREATED_FRAME = { width: 57, height: 74 };
export const PINS = {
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
  created: {
    source: require("../../assets/markers/marker-created.png"),
    frame: CREATED_FRAME,
  },
} as const;

// A just-collected smiley (or a just-sent pin) pops up from its tip: waits for the card to close,
// then stretches tall, squashes as it lands and settles (one 0..1 clock). The pin's art leaves
// room in its frame, so the stretch isn't clipped.
// All three pins have their tip at y 63 of the 74 pt frame (see above).
const TIP_OFFSET = 63 - CREATED_FRAME.height / 2;
export const POP_DELAY_MS = 250;
export const POP_MS = 500;
const POP_T = [0, 0.45, 0.7, 1];

/** The pop's transform for a 0..1 clock, scaling about the pin's tip. */
export function popTransform(pop: Animated.Value) {
  return [
    { translateY: TIP_OFFSET }, // scale about the tip, not the frame centre
    { scaleX: pop.interpolate({ inputRange: POP_T, outputRange: [0, 0.88, 1.1, 1] }) },
    { scaleY: pop.interpolate({ inputRange: POP_T, outputRange: [0, 1.15, 0.92, 1] }) },
    { translateY: -TIP_OFFSET },
  ];
}

/** Where the PNG sits inside the frame. */
export function artStyle(type: PinType) {
  const pin = PINS[type];
  return "art" in pin ? pin.art : ({ position: "absolute", left: 0, top: 0, ...pin.frame } as const);
}
