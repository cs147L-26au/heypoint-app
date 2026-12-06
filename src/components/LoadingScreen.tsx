import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from "react-native";

import LoadingPin from "../../assets/svg/loading-pin.svg";
import LoadingShadow from "../../assets/svg/loading-shadow.svg";
import { colors } from "../theme";

type Props = {
  /** True when the app is ready: the screen fades out and removes itself. */
  done: boolean;
  /** Called once the screen is on screen, so the native splash can go. */
  onShown?: () => void;
};

// A HeyPoint bouncing lightly on a cyan screen, shown when the app first opens. Drawn over the
// app (see src/app/_layout.tsx) so the home screen is ready underneath when it fades out.
// Pin and shadow are exports of the loading frames (the pin is 105 x 130, the shadow 24 x 3).
const PIN = { width: 105, height: 130 };
const SHADOW = { width: 24, height: 3 };
const HOP = 26; // how high the pin rises, from the two reference frames
const FADE_MS = 400;

type Keyframe = { ms: number; y: number; sx: number; sy: number; shadow: number; ease: (t: number) => number };
// One bounce, about a second. Squash and stretch pivot at the pin's tip: a squash before the jump,
// a stretch going up and coming down, a short hang at the top, a squash on landing, then a settle.
const out = Easing.out(Easing.cubic);
const BOUNCE: Keyframe[] = [
  { ms: 140, y: 0, sx: 1.1, sy: 0.88, shadow: 1.05, ease: Easing.out(Easing.quad) }, // anticipate
  { ms: 260, y: -HOP, sx: 0.92, sy: 1.12, shadow: 0.6, ease: out }, // rise
  { ms: 90, y: -HOP, sx: 1, sy: 1, shadow: 0.55, ease: Easing.inOut(Easing.quad) }, // hang
  { ms: 240, y: 0, sx: 0.94, sy: 1.1, shadow: 1, ease: Easing.in(Easing.cubic) }, // fall
  { ms: 90, y: 0, sx: 1.12, sy: 0.86, shadow: 1.1, ease: Easing.out(Easing.quad) }, // land
  { ms: 180, y: 0, sx: 1, sy: 1, shadow: 1, ease: Easing.out(Easing.back(1.6)) }, // settle
];

export function LoadingScreen({ done, onShown }: Props) {
  const y = useRef(new Animated.Value(0)).current;
  const sx = useRef(new Animated.Value(1)).current;
  const sy = useRef(new Animated.Value(1)).current;
  const shadow = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const [gone, setGone] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => sub.remove();
  }, []);

  // The bounce loops until the screen goes. With "Reduce motion" on, the pin stays still.
  useEffect(() => {
    if (reduceMotion) return;
    const to = (value: Animated.Value, k: Keyframe, toValue: number) =>
      Animated.timing(value, { toValue, duration: k.ms, easing: k.ease, useNativeDriver: true });
    const loop = Animated.loop(
      Animated.sequence(
        BOUNCE.map((k) => Animated.parallel([to(y, k, k.y), to(sx, k, k.sx), to(sy, k, k.sy), to(shadow, k, k.shadow)])),
      ),
    );
    loop.start();
    return () => loop.stop();
  }, [reduceMotion, y, sx, sy, shadow]);

  useEffect(() => {
    if (!done) return;
    Animated.timing(opacity, { toValue: 0, duration: FADE_MS, useNativeDriver: true }).start(() => setGone(true));
  }, [done, opacity]);

  if (gone) return null;

  return (
    <Animated.View
      style={[styles.screen, { opacity }]}
      pointerEvents={done ? "none" : "auto"}
      onLayout={onShown}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading HeyPoint"
    >
      <View style={styles.group}>
        <Animated.View
          style={[PIN, { transformOrigin: "50% 100%", transform: [{ translateY: y }, { scaleX: sx }, { scaleY: sy }] }]}
        >
          <LoadingPin width={PIN.width} height={PIN.height} />
        </Animated.View>
        <Animated.View
          style={[
            styles.shadow,
            {
              opacity: shadow.interpolate({ inputRange: [0.5, 1.1], outputRange: [0.45, 1], extrapolate: "clamp" }),
              transform: [{ scale: shadow }],
            },
          ]}
        >
          <LoadingShadow width={SHADOW.width} height={SHADOW.height} />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", backgroundColor: colors.cyan },
  group: { alignItems: "center" },
  shadow: { marginTop: 6, ...SHADOW },
});
