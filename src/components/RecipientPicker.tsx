import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { Friend } from "../hooks/useFriends";
import { colors, radius, spacing, textStyles } from "../theme";

type Props = {
  /** Suggestions for what's typed in the "Send To:" tab. Empty shows a "no match" row. */
  options: Friend[];
  onSelect: (friend: Friend) => void;
};

// The suggestion list that opens under the "Send To:" tab on the compose card (163:1901).
export function RecipientPicker({ options, onSelect }: Props) {
  return (
    <View style={styles.list} accessibilityRole="menu">
      {options.length === 0 ? (
        <Text style={[textStyles.label, styles.row]}>No friends with that name</Text>
      ) : (
        options.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => onSelect(f)}
            accessibilityRole="menuitem"
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <MaterialIcons name="person-outline" size={18} color={colors.ink} />
            <Text style={[textStyles.label, styles.name]} numberOfLines={1}>
              {f.display_name}
            </Text>
          </Pressable>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    borderRadius: radius.sm,
    backgroundColor: colors.white,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  name: { flex: 1 },
  pressed: { opacity: 0.6 },
});
