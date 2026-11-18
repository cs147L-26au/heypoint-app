import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { subscribeToToasts } from "../lib/toast";
import { colors, radius, spacing, textStyles } from "../theme";

const VISIBLE_MS = 2000;
const FADE_MS = 200;

// Shows messages from showToast() near the top of the screen, e.g. "HeyPoint sent".
// Render once, after the <Stack> in the root layout, so it floats over every screen.
export function Toast() {
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState<string | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = subscribeToToasts((next) => {
      clearTimeout(hideTimer);
      setMessage(next);
      Animated.timing(opacity, { toValue: 1, duration: FADE_MS, useNativeDriver: true }).start();
      hideTimer = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: FADE_MS, useNativeDriver: true }).start(
          ({ finished }) => finished && setMessage(null),
        );
      }, VISIBLE_MS);
    });
    return () => {
      clearTimeout(hideTimer);
      unsubscribe();
    };
  }, [opacity]);

  if (!message) return null;

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[styles.toast, { top: insets.top + spacing.sm, opacity }]}
    >
      <Text style={textStyles.label}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    alignSelf: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.yellowBorder,
    backgroundColor: colors.yellow,
  },
});
