import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, textStyles } from "../theme";

type Props = {
  /** False until the HeyPoint is collected: the Reply pill is dimmed and ignores taps. */
  collected: boolean;
  /** Opens the replies tab; `focusInput` also puts the keyboard in its Reply field. */
  onOpen: (focusInput: boolean) => void;
};

// What the card shows for replies (Figma 99:4905): the "Reply:" pill and the "Show replies" row.
// The typing and the thread live in the replies tab (RepliesSheet), so the card itself stays still.
export function RepliesToggle({ collected, onOpen }: Props) {
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => onOpen(true)}
        disabled={!collected}
        accessibilityRole="button"
        accessibilityLabel="Reply"
        accessibilityState={{ disabled: !collected }}
        style={({ pressed }) => [styles.pill, !collected && styles.disabled, pressed && styles.pressed]}
      >
        <Text style={textStyles.label}>Reply:</Text>
      </Pressable>

      <Pressable
        onPress={() => onOpen(false)}
        accessibilityRole="button"
        style={styles.toggle}
      >
        <MaterialIcons name="arrow-drop-down" size={28} color={colors.ink} />
        <Text style={textStyles.label}>Show replies</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  pill: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.7 },
  toggle: { flexDirection: "row", alignItems: "center", gap: spacing.xs, paddingLeft: spacing.xs },
});
