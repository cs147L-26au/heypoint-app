import { Pressable, StyleSheet } from "react-native";

import InventoryBox from "../../assets/svg/icon-inventory-box.svg";
import { colors, radius, spacing } from "../theme";

type Props = {
  onPress: () => void;
};

// Figma: home map (129:9954). The chip runs off the right edge of the screen there,
// so this is the visible 98 x 50 part. Place it with position: "absolute", right: 0.
const ICON_WIDTH = 46;
const ICON_HEIGHT = Math.round((ICON_WIDTH * 482) / 596); // keeps the SVG's aspect ratio

export function InventoryChip({ onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Open inventory"
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
    >
      <InventoryBox width={ICON_WIDTH} height={ICON_HEIGHT} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    width: 98,
    height: 50,
    paddingLeft: spacing.sm,
    justifyContent: "center",
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.button,
    borderBottomLeftRadius: radius.button,
  },
  pressed: { opacity: 0.7 },
});
