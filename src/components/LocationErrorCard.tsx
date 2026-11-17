import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, textStyles } from "../theme";

type Props = {
  message: string;
};

// Small card shown over the map when location is off or permission is denied.
export function LocationErrorCard({ message }: Props) {
  return (
    <View style={styles.card} accessibilityRole="alert">
      <Text style={styles.message}>{message}</Text>
      <Pressable
        onPress={() => Linking.openSettings()}
        accessibilityRole="button"
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={textStyles.label}>Open Settings</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.card,
    borderWidth: 2,
    borderColor: colors.ink,
  },
  message: { ...textStyles.message },
  button: {
    alignSelf: "flex-start",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.yellow,
    borderRadius: radius.button,
    borderWidth: 2,
    borderColor: colors.yellowBorder,
  },
  pressed: { opacity: 0.7 },
});
