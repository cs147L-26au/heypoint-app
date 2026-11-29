import { useEffect, useRef } from "react";
import { Animated, BackHandler, Pressable, StyleSheet, Text, View } from "react-native";

import { ActionButton } from "./ActionButton";
import { colors, radius, spacing, textStyles } from "../theme";

type Props = {
  visible: boolean;
  /** The destructive action, e.g. delete the HeyPoint. */
  onConfirm: () => void;
  /** Called by "Don't Delete", a tap outside the card, or Android's back button. */
  onCancel: () => void;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

// Figma: "Delete Confirm" component (296:6245), drawn at 2x (580 wide); halved here for the phone.
// Used before trashing on the view card (156:1903) and the inventory detail (163:1907).
//
// Drawn inside the screen (not a native Modal) so that when Delete closes the screen, the popup
// leaves together with the card in one transition. Render it as the LAST child of a full-screen
// container so it sits on top and covers the whole screen.
const CARD_WIDTH = 290;
const MESSAGE_HEIGHT = 244;
const FADE_IN_MS = 150;

export function ConfirmPopup({
  visible,
  onConfirm,
  onCancel,
  message = "Are you sure you want to delete this Heypoint?",
  confirmLabel = "Delete",
  cancelLabel = "Don’t Delete",
}: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  // Latest onCancel, so a screen re-render (new inline function) doesn't restart the fade.
  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;

  useEffect(() => {
    if (!visible) return;
    opacity.setValue(0);
    Animated.timing(opacity, { toValue: 1, duration: FADE_IN_MS, useNativeDriver: true }).start();
    // Android back button cancels instead of leaving the screen.
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      cancelRef.current();
      return true;
    });
    return () => sub.remove();
  }, [visible, opacity]);

  if (!visible) return null;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]} accessibilityViewIsModal>
      {/* Transparent backdrop: tapping outside the card cancels. */}
      <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel="Cancel">
        {/* Swallows taps on the card so they don't reach the backdrop. */}
        <Pressable style={styles.card} onPress={() => {}} accessible={false}>
          <View style={styles.messageBox}>
            <Text style={styles.message} accessibilityRole="header">
              {message}
            </Text>
          </View>
          <View style={styles.buttons}>
            <ActionButton label={confirmLabel} variant="delete" onPress={onConfirm} />
            <ActionButton label={cancelLabel} variant="collect" onPress={onCancel} />
          </View>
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
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  message: { ...textStyles.heading, textAlign: "center" },
  buttons: { flexDirection: "row", justifyContent: "space-between" },
});
