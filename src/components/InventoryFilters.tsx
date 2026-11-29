import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Dropdown } from "./Dropdown";
import { RecipientPicker } from "./RecipientPicker";
import { matchFriends, type Friend } from "../hooks/useFriends";
import { MONTHS } from "../lib/dates";
import { colors, radius, spacing, textStyles } from "../theme";

type Props = {
  friends: Friend[];
  /** Only HeyPoints from this friend; null for everyone. */
  from: Friend | null;
  onFromChange: (friend: Friend | null) => void;
  /** 0-11, or null for any month. */
  month: number | null;
  onMonthChange: (month: number | null) => void;
  year: number | null;
  onYearChange: (year: number | null) => void;
  /** Years to offer, newest first. */
  years: number[];
};

type Panel = "from" | "date" | null;

const byName = (a: Friend, b: Friend) => a.display_name.localeCompare(b.display_name);

// The From and Date chips under the inventory search bar (Figma 163:1899). Each chip opens a
// panel below it; a chip with a filter set turns yellow and shows an x to clear it.
export function InventoryFilters(p: Props) {
  const [panel, setPanel] = useState<Panel>(null);
  const [query, setQuery] = useState("");
  const toggle = (next: Panel) => setPanel((cur) => (cur === next ? null : next));

  // Typing shows matches (names that start with it first); otherwise every friend, A to Z.
  const options = query.trim() ? matchFriends(p.friends, query) : [...p.friends].sort(byName);
  const dateLabel =
    p.month !== null && p.year !== null
      ? `${MONTHS[p.month].slice(0, 3)} ${p.year}`
      : p.month !== null
        ? MONTHS[p.month]
        : p.year !== null
          ? String(p.year)
          : "Date";

  const pickFriend = (f: Friend) => {
    p.onFromChange(f);
    setQuery("");
    setPanel(null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.chips}>
        <Chip
          icon="person-outline"
          label={p.from ? p.from.display_name : "From"}
          active={p.from !== null}
          open={panel === "from"}
          onPress={() => toggle("from")}
          onClear={() => p.onFromChange(null)}
        />
        <Chip
          icon="calendar-today"
          label={dateLabel}
          active={p.month !== null || p.year !== null}
          open={panel === "date"}
          onPress={() => toggle("date")}
          onClear={() => {
            p.onMonthChange(null);
            p.onYearChange(null);
          }}
        />
      </View>

      {panel === "from" ? (
        <View style={styles.panel}>
          <View style={styles.input}>
            <MaterialIcons name="search" size={18} color={colors.ink} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Type a friend's name"
              placeholderTextColor={colors.placeholder}
              style={[textStyles.message, styles.inputText]}
              autoFocus
              autoCorrect={false}
              autoCapitalize="none"
            />
          </View>
          <RecipientPicker options={options} onSelect={pickFriend} />
        </View>
      ) : null}

      {panel === "date" ? (
        <View style={[styles.panel, styles.dateRow]}>
          <Dropdown
            label="Month"
            value={p.month}
            onChange={p.onMonthChange}
            options={[{ label: "Any month", value: null }, ...MONTHS.map((m, i) => ({ label: m, value: i }))]}
          />
          <Dropdown
            label="Year"
            value={p.year}
            onChange={p.onYearChange}
            options={[{ label: "Any year", value: null }, ...p.years.map((y) => ({ label: String(y), value: y }))]}
          />
        </View>
      ) : null}
    </View>
  );
}

type ChipProps = {
  icon: "person-outline" | "calendar-today";
  label: string;
  active: boolean;
  open: boolean;
  onPress: () => void;
  onClear: () => void;
};

function Chip({ icon, label, active, open, onPress, onClear }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.pressed]}
    >
      <MaterialIcons name={icon} size={14} color={colors.ink} />
      <Text style={textStyles.label} numberOfLines={1}>
        {label}
      </Text>
      {active ? (
        <Pressable onPress={onClear} hitSlop={spacing.sm} accessibilityRole="button" accessibilityLabel={`Clear ${label}`}>
          <MaterialIcons name="close" size={14} color={colors.ink} />
        </Pressable>
      ) : (
        <MaterialIcons name={open ? "arrow-drop-up" : "arrow-drop-down"} size={16} color={colors.ink} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  chips: { flexDirection: "row", gap: spacing.lg },
  chip: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  chipActive: { backgroundColor: colors.yellow },
  panel: { gap: spacing.sm },
  dateRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md },
  input: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    height: 30,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  inputText: { flex: 1, paddingVertical: 0, color: colors.ink },
  pressed: { opacity: 0.7 },
});
