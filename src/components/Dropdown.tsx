import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, textStyles } from "../theme";

export type DropdownOption<T> = { label: string; value: T };

type Props<T> = {
  /** For screen readers, e.g. "Month". */
  label: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
};

// A pill that opens a list of choices underneath it, e.g. the inventory's Month and Year filters.
// The list sits in the layout (it pushes content down), so it never hides behind other views.
export function Dropdown<T>({ label, value, options, onChange }: Props<T>) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value)?.label ?? label;

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current}`}
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
      >
        <Text style={[textStyles.label, styles.pillText]} numberOfLines={1}>
          {current}
        </Text>
        <MaterialIcons name={open ? "arrow-drop-up" : "arrow-drop-down"} size={20} color={colors.ink} />
      </Pressable>

      {open ? (
        <View style={styles.list} accessibilityRole="menu">
          {options.map((o) => (
            <Pressable
              key={String(o.value)}
              onPress={() => {
                onChange(o.value);
                setOpen(false);
              }}
              accessibilityRole="menuitem"
              accessibilityState={{ selected: o.value === value }}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <Text style={[textStyles.label, styles.rowText]} numberOfLines={1}>
                {o.label}
              </Text>
              {o.value === value ? <MaterialIcons name="check" size={16} color={colors.ink} /> : null}
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: spacing.xs },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  pillText: { flex: 1 },
  list: { borderRadius: radius.sm, backgroundColor: colors.white, overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  rowText: { flex: 1 },
  pressed: { opacity: 0.6 },
});
