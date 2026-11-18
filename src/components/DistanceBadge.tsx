import { StyleSheet, Text, View } from "react-native";

import { formatDistance } from "../lib/geo";
import { colors, radius, spacing, textStyles } from "../theme";

type Props = {
  meters: number;
  /** Visible caption above the distance, e.g. "Nearest HeyPoint". */
  label: string;
};

// Same white fill, blue outline and corner radius as InventoryChip.
export function DistanceBadge({ meters, label }: Props) {
  const distance = formatDistance(meters);
  return (
    <View style={styles.badge} accessibilityRole="text" accessibilityLabel={`${label}: ${distance}`}>
      <Text style={styles.label}>{label}</Text>
      <Text style={textStyles.button}>{distance}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.blue,
    borderRadius: radius.button,
  },
  label: { ...textStyles.label, color: colors.blue },
});
