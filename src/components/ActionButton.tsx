import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, textStyles } from "../theme";

export type ActionButtonVariant = "delete" | "cancel" | "send" | "collect" | "info";
export type ActionButtonSize = "md" | "sm";

type Props = {
  label: string;
  onPress: () => void;
  variant: ActionButtonVariant;
  size?: ActionButtonSize;
  disabled?: boolean;
  /** Shows a spinner in place of the icon and ignores taps, e.g. while Send is saving. */
  loading?: boolean;
  /** Overrides the size's fixed width, e.g. for longer labels like "Don't Remove". */
  width?: number;
};

// Figma: Delete / Send on the compose card (163:1903), Collect on the view card (156:1903).
const variants = {
  delete: { fill: colors.pink, border: colors.pinkBorder, icon: "delete", iconSide: "left" },
  // Same look as delete without the trash icon, e.g. Cancel on the compose card in edit mode.
  cancel: { fill: colors.pink, border: colors.pinkBorder, icon: null, iconSide: null },
  send: { fill: colors.yellow, border: colors.yellowBorder, icon: "arrow-right", iconSide: "right" },
  collect: { fill: colors.yellow, border: colors.yellowBorder, icon: null, iconSide: null },
  // Cyan, e.g. OK on the Location Access card.
  info: { fill: colors.cyan, border: colors.cyan, icon: null, iconSide: null },
} as const;

const sizes = {
  md: { width: 118, height: 36, borderWidth: 2, icon: 18, text: textStyles.button },
  sm: { width: 84, height: 24, borderWidth: 1, icon: 14, text: textStyles.label },
} as const;

export function ActionButton({
  label,
  onPress,
  variant,
  size = "md",
  disabled = false,
  loading = false,
  width,
}: Props) {
  const v = variants[variant];
  const s = sizes[size];
  const icon = loading ? (
    <ActivityIndicator size="small" color={colors.ink} />
  ) : v.icon ? (
    <MaterialIcons name={v.icon} size={s.icon} color={colors.ink} />
  ) : null;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        {
          width: width ?? s.width,
          height: s.height,
          borderWidth: s.borderWidth,
          backgroundColor: v.fill,
          borderColor: v.border,
        },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View style={styles.row}>
        {v.iconSide === "left" && icon}
        {/* Boldonse is wide: longer labels such as "Don't Delete" shrink to fit the button. */}
        <Text style={s.text} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {label}
        </Text>
        {v.iconSide === "right" && icon}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.button,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
  },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  disabled: { opacity: 0.4 },
});
