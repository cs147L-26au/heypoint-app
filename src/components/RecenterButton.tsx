import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet } from "react-native";

import { colors, radius } from "../theme";

type Props = {
  onPress: () => void;
};

// Not in Figma. Styled to match InventoryChip: 50 px, white, ink icon, 0.7 opacity when pressed.
const SIZE = 50;
const ICON_SIZE = 26;

export function RecenterButton({ onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Recenter on my location"
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <MaterialIcons name="my-location" size={ICON_SIZE} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  pressed: { opacity: 0.7 },
});
