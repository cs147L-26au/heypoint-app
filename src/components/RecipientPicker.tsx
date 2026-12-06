import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import type { Friend } from "../hooks/useFriends";
import { colors, radius, spacing, textStyles } from "../theme";

type Props = {
  /** Suggestions for what's typed in the "Send To:" tab. Empty shows a "no match" row. */
  options: Friend[];
  onSelect: (friend: Friend) => void;
  /** I have no friends yet: show "Add a friend first", linking to the friends screen. */
  noFriends?: boolean;
};

const ROW_HEIGHT = 42;
/** Rows shown before the list scrolls inside itself, so it never reaches the buttons below. */
const MAX_ROWS = 4;

// The suggestion list that opens under the "Send To:" tab on the compose card (163:1901). It is
// meant to float over the card (the screen positions it), so it never changes the card's size.
export function RecipientPicker({ options, onSelect, noFriends = false }: Props) {
  return (
    <View style={styles.shadow}>
      <ScrollView
        style={styles.list}
        accessibilityRole="menu"
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
      >
        {noFriends ? (
          <Pressable
            onPress={() => router.push("/friends")}
            accessibilityRole="link"
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <MaterialIcons name="person-add-alt" size={18} color={colors.ink} />
            <Text style={[textStyles.label, styles.name]}>Add a friend first</Text>
            <MaterialIcons name="chevron-right" size={18} color={colors.ink} />
          </Pressable>
        ) : options.length === 0 ? (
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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // The shadow lives on an outer view: the list clips its corners (overflow), which would cut it off.
  shadow: {
    borderRadius: radius.sm,
    backgroundColor: colors.white,
    shadowColor: colors.ink,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  list: {
    maxHeight: ROW_HEIGHT * MAX_ROWS,
    borderRadius: radius.sm,
    // Thin ink outline like the card's own, so it stands out from the white boxes under it.
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.ink,
    backgroundColor: colors.white,
  },
  row: {
    minHeight: ROW_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  name: { flex: 1 },
  pressed: { opacity: 0.6 },
});
