import { Pressable, StyleSheet } from "react-native";

import NotificationFace from "../../assets/svg/notification-face.svg";
import { colors, radius, spacing } from "../theme";

type Props = {
  onPress: () => void;
};

// Opens the profile and friends screen. A mirror image of InventoryChip: it runs off the left
// edge of the home map, at the same height. Place it with position: "absolute", left: 0.
// Not in Figma yet; placement agreed as "next to the Inventory chip" in the Sprint 2 plan.
export function ProfileChip({ onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Open profile and friends"
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
    >
      <NotificationFace width={38} height={38} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    width: 98,
    height: 50,
    paddingRight: spacing.sm,
    alignItems: "flex-end",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderTopRightRadius: radius.button,
    borderBottomRightRadius: radius.button,
  },
  pressed: { opacity: 0.7 },
});
