import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import type { Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { goBack } from "../lib/nav";
import { colors, radius, textStyles } from "../theme";
import { tabStyles } from "./cardTab";

type Props = {
  /** "round": white circle on the inventory screens. "tab": the Exit tab on a HeyPointCard. */
  variant?: "round" | "tab";
  /** Where to go if there is no previous screen. */
  fallback?: Href;
  /** Replaces the default "go back" behavior. */
  onPress?: () => void;
};

// Figma: round button 163:1899, 163:1907 (60 x 60); Exit tab 156:1903.
// Needs no props: it goes back, or to `fallback` when there is nothing to go back to.
export function BackButton({ variant = "round", fallback = "/", onPress }: Props) {
  const press = onPress ?? (() => goBack(fallback));

  if (variant === "tab") {
    return (
      <Pressable
        onPress={press}
        accessibilityRole="button"
        accessibilityLabel="Exit"
        style={({ pressed }) => [tabStyles.tab, pressed && styles.pressed]}
      >
        <View style={tabStyles.row}>
          <MaterialIcons name="arrow-left" size={18} color={colors.ink} />
          <Text style={textStyles.label}>Exit</Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={press}
      accessibilityRole="button"
      accessibilityLabel="Back"
      style={({ pressed }) => [styles.round, pressed && styles.pressed]}
    >
      <MaterialIcons name="arrow-left" size={60} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  round: {
    width: 60,
    height: 60,
    borderRadius: radius.full,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.7 },
});
