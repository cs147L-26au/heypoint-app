import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet } from "react-native";

import { colors, radius, spacing } from "../theme";

export type TrashButtonSize = "sm" | "md";

type Props = {
  onPress: () => void;
  size?: TrashButtonSize;
  /** What screen readers say. Defaults to "Delete HeyPoint". */
  accessibilityLabel?: string;
};

// Figma: sm on the view card (156:1903, ~32 px), md on the inventory detail (163:1907, 44 px).
const sizes = {
  sm: { box: 32, icon: 18 },
  md: { box: 44, icon: 24 },
} as const;

export function TrashButton({ onPress, size = "sm", accessibilityLabel = "Delete HeyPoint" }: Props) {
  const s = sizes[size];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={spacing.sm}
      style={({ pressed }) => [styles.base, { width: s.box, height: s.box }, pressed && styles.pressed]}
    >
      <MaterialIcons name="delete" size={s.icon} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.pink,
    borderRadius: radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.7, transform: [{ scale: 0.94 }] },
});
