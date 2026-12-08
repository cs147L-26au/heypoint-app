import { useEffect, useRef } from "react";
import { Animated, Easing, Image, StyleSheet } from "react-native";

import { CREATED_FRAME, PINS, POP_DELAY_MS, POP_MS, artStyle, popTransform, type PinType } from "./pinArt";

type Props = {
  /** Screen point of the marker's anchor (bottom centre of its frame). */
  x: number;
  y: number;
  type: PinType;
  onDone: () => void;
};

/** Android: a copy of a pin popping up at its spot, drawn above the map (see pinPopStore). */
export function PinPopEffect({ x, y, type, onDone }: Props) {
  const pop = useRef(new Animated.Value(0)).current;
  const doneRef = useRef(onDone);
  doneRef.current = onDone; // the parent passes a new function each render; don't restart for that
  useEffect(() => {
    Animated.sequence([
      Animated.delay(POP_DELAY_MS),
      Animated.timing(pop, { toValue: 1, duration: POP_MS, easing: Easing.linear, useNativeDriver: true }),
    ]).start(() => doneRef.current());
  }, [pop]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.frame,
        { left: x - CREATED_FRAME.width / 2, top: y - CREATED_FRAME.height },
        { transform: popTransform(pop) },
      ]}
    >
      <Image source={PINS[type].source} style={artStyle(type)} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  frame: { position: "absolute", ...CREATED_FRAME },
});
