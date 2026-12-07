import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet } from "react-native";

import Poof from "../../assets/svg/poof.svg";

const WIDTH = 80;
const HEIGHT = Math.round((WIDTH * 541) / 556); // keep the SVG's aspect ratio
const GROW_MS = 250;
const FADE_MS = 550;
const RISE = 12;

type Props = {
  /** Screen point of the pin's tip; the cloud sits over the pin body just above it. */
  x: number;
  y: number;
  onDone: () => void;
};

/** The poof cloud: pops up over a spot, grows, drifts up a little and fades (~800 ms). */
export function PoofEffect({ x, y, onDone }: Props) {
  const t = useRef(new Animated.Value(0)).current;
  const doneRef = useRef(onDone);
  doneRef.current = onDone; // the parent passes a new function each render; don't restart for that
  useEffect(() => {
    Animated.timing(t, {
      toValue: 1,
      duration: GROW_MS + FADE_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => finished && doneRef.current());
  }, [t]);

  const split = GROW_MS / (GROW_MS + FADE_MS);
  const style = {
    opacity: t.interpolate({ inputRange: [0, 0.1, split, 1], outputRange: [0, 1, 1, 0] }),
    transform: [
      { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -RISE] }) },
      { scale: t.interpolate({ inputRange: [0, split, 1], outputRange: [0.3, 1.15, 1.4] }) },
    ],
  };
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.cloud, { left: x - WIDTH / 2, top: y - HEIGHT }, style]}
    >
      <Poof width={WIDTH} height={HEIGHT} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cloud: { position: "absolute", width: WIDTH, height: HEIGHT },
});
