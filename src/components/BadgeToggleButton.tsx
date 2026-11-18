import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet } from "react-native";

import { colors, radius } from "../theme";

type Props = {
  /** Whether the distance card is currently showing. */
  on: boolean;
  onPress: () => void;
};

// Not in Figma. Same look as RecenterButton: 50 px, white, ink icon, 0.7 opacity when pressed.
const SIZE = 50;
const ICON_SIZE = 26;

export function BadgeToggleButton({ on, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="switch"
      accessibilityLabel="Show distance card"
      accessibilityState={{ checked: on }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <MaterialIcons name={on ? "visibility" : "visibility-off"} size={ICON_SIZE} color={colors.ink} />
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
