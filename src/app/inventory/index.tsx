// Inventory grid (Figma 163:1899): everything the current user has collected.
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import InventoryBox from "../../../assets/svg/icon-inventory-box.svg";
import { BackButton } from "../../components/BackButton";
import { InventoryFilters } from "../../components/InventoryFilters";
import { InventoryTile } from "../../components/InventoryTile";
import { useSession } from "../../context/SessionContext";
import { useFriends, type Friend } from "../../hooks/useFriends";
import { useHeyPoints } from "../../hooks/useHeyPoints";
import { inventoryDate, shortDate } from "../../lib/dates";
import { hasUnreadReplies } from "../../lib/unreadReplies";
import { colors, radius, spacing, textStyles } from "../../theme";

const COLUMNS = 3;
const MIN_SLOTS = 12; // Figma shows a 3 x 4 grid of slots

// Fixed rows of 3, so a wider phone gets bigger gaps instead of a fourth column.
function toRows<T>(items: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size));
}

export default function InventoryScreen() {
  const { collected, nameFor } = useHeyPoints();
  const { friends } = useFriends();
  const { userId } = useSession();
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState<Friend | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [year, setYear] = useState<number | null>(null);

  // Years that have something in them, newest first (this year when the inventory is empty).
  const years = useMemo(() => {
    const set = new Set(collected.map((h) => inventoryDate(h).getFullYear()));
    if (set.size === 0) set.add(new Date().getFullYear());
    return [...set].sort((a, b) => b - a);
  }, [collected]);

  // Search, From, Month and Year all apply together.
  const q = query.trim().toLowerCase();
  const filtering = q !== "" || from !== null || month !== null || year !== null;
  const shown = collected.filter((h) => {
    const d = inventoryDate(h);
    if (q && !`${h.text ?? ""} ${nameFor(h.sender_id)}`.toLowerCase().includes(q)) return false;
    if (from && h.sender_id !== from.id) return false;
    if (month !== null && d.getMonth() !== month) return false;
    if (year !== null && d.getFullYear() !== year) return false;
    return true;
  });
  const slots = Math.max(MIN_SLOTS, Math.ceil(shown.length / COLUMNS) * COLUMNS);
  const tiles = [
    ...shown.map((h) => (
      <InventoryTile
        key={h.id}
        imageUri={h.image_url ?? undefined}
        textOnly={!h.image_url}
        date={shortDate(inventoryDate(h))}
        unread={hasUnreadReplies(h, userId)}
        onPress={() => router.push({ pathname: "/inventory/[id]", params: { id: h.id } })}
      />
    )),
    ...Array.from({ length: slots - shown.length }, (_, i) => <InventoryTile key={`empty-${i}`} />),
  ];

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <BackButton />
          <View style={styles.header} accessibilityRole="header">
            <InventoryBox width={61} height={49} />
            <Text style={textStyles.heading}>Inventory</Text>
          </View>
        </View>

        <View style={styles.filters}>
          <View style={styles.search}>
            <MaterialIcons name="search" size={20} color={colors.ink} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search"
              placeholderTextColor={colors.placeholder}
              style={[textStyles.message, styles.searchInput]}
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
          </View>
          <InventoryFilters
            friends={friends}
            from={from}
            onFromChange={setFrom}
            month={month}
            onMonthChange={setMonth}
            year={year}
            onYearChange={setYear}
            years={years}
          />
        </View>

        {shown.length === 0 ? (
          <Text style={[textStyles.label, styles.empty]}>
            {filtering ? "No HeyPoints match these filters." : "Nothing collected yet. Walk up to a HeyPoint on the map to collect it."}
          </Text>
        ) : null}

        <View style={styles.grid}>
          {toRows(tiles, COLUMNS).map((row, r) => (
            <View key={r} style={styles.gridRow}>
              {row}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cyan },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.xxxl },
  headerRow: { flexDirection: "row", alignItems: "center", gap: spacing.xl },
  header: {
    flex: 1,
    height: 81,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  filters: { gap: spacing.xl },
  search: {
    height: 30,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  searchInput: { flex: 1, paddingVertical: 0, color: colors.ink },
  empty: { textAlign: "center", color: colors.ink },
  grid: { gap: spacing.xxl },
  gridRow: { flexDirection: "row", justifyContent: "space-between" },
});
