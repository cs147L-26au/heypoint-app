import { useEffect, useRef, type ReactNode } from "react";
import { Animated, BackHandler, Pressable, StyleSheet, View } from "react-native";

import { colors, radius, spacing } from "../theme";

type Props = {
  visible: boolean;
  /** Called by a tap outside the card or Android's back button. */
  onDismiss: () => void;
  /** Fills the white message box, e.g. text, or a badge plus text. */
  children: ReactNode;
  /** The button row under the message box. */
  actions: ReactNode;
  /** Two buttons sit apart by default; "center" is for a single button. */
  actionsAlign?: "space-between" | "center";
  /** A tap outside the card calls onDismiss (default). false: only the buttons close it. */
  dismissOnOutsidePress?: boolean;
};

// Shared card for popups. Modeled on the "Delete Confirm" component (296:6245), drawn at 2x
// (580 wide) in Figma and halved here for the phone. ConfirmPopup and the too-far popup use it.
//
// Drawn inside the screen (not a native Modal) so that when an action closes the screen, the popup
// leaves together with the card in one transition. Render it as the LAST child of a full-screen
// container so it sits on top and covers the whole screen.
const CARD_WIDTH = 290;
const MESSAGE_HEIGHT = 244;
const FADE_IN_MS = 150;

export function Popup({
  visible,
  onDismiss,
  children,
  actions,
  actionsAlign = "space-between",
  dismissOnOutsidePress = true,
}: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  // Latest onDismiss, so a screen re-render (new inline function) doesn't restart the fade.
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  useEffect(() => {
    if (!visible) return;
    opacity.setValue(0);
    Animated.timing(opacity, { toValue: 1, duration: FADE_IN_MS, useNativeDriver: true }).start();
    // Android back button dismisses instead of leaving the screen.
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      dismissRef.current();
      return true;
    });
    return () => sub.remove();
  }, [visible, opacity]);

  if (!visible) return null;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]} accessibilityViewIsModal>
      {/* Transparent backdrop: it blocks the map and buttons behind; tapping it dismisses if allowed. */}
      <Pressable
        style={styles.backdrop}
        onPress={dismissOnOutsidePress ? onDismiss : undefined}
        accessibilityLabel={dismissOnOutsidePress ? "Dismiss" : undefined}
        accessible={dismissOnOutsidePress}
      >
        {/* Swallows taps on the card so they don't reach the backdrop. */}
        <Pressable style={styles.card} onPress={() => {}} accessible={false}>
          <View style={styles.messageBox}>{children}</View>
          <View style={[styles.buttons, { justifyContent: actionsAlign }]}>{actions}</View>
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: "center", justifyContent: "center" },
  card: {
    width: CARD_WIDTH,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.xxxl,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.ink,
    backgroundColor: colors.cyan,
  },
  messageBox: {
    height: MESSAGE_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.lg,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  buttons: { flexDirection: "row" },
});
