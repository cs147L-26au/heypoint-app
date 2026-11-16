// Inventory grid (Figma 163:1899): everything the current user has collected.
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import InventoryBox from "../../../assets/svg/icon-inventory-box.svg";
import { BackButton } from "../../components/BackButton";
import { InventoryTile } from "../../components/InventoryTile";
import { useMockHeyPoints } from "../../hooks/useMockHeyPoints";
import { mockUserName } from "../../lib/mockHeyPoints";
import { colors, fontSize, radius, spacing, textStyles } from "../../theme";

const COLUMNS = 3;
const MIN_SLOTS = 12; // Figma shows a 3 x 4 grid of slots

// Fixed rows of 3, so a wider phone gets bigger gaps instead of a fourth column.
function toRows<T>(items: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size));
}

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

function FilterChip({ icon, label }: { icon: "person-outline" | "calendar-today"; label: string }) {
  return (
    <View style={styles.chip} accessibilityLabel={`${label} filter (coming soon)`}>
      <MaterialIcons name={icon} size={14} color={colors.ink} />
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

export default function InventoryScreen() {
  const { collected } = useMockHeyPoints();
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const shown = q
    ? collected.filter((h) => `${h.text ?? ""} ${mockUserName(h.sender_id)}`.toLowerCase().includes(q))
    : collected;
  const slots = Math.max(MIN_SLOTS, Math.ceil(shown.length / COLUMNS) * COLUMNS);
  const tiles = [
    ...shown.map((h) => (
      <InventoryTile
        key={h.id}
        imageUri={h.image_url ?? undefined}
        onPress={() => router.push({ pathname: "/inventory/[id]", params: { id: h.id } })}
      />
    )),
    ...Array.from({ length: slots - shown.length }, (_, i) => <InventoryTile key={`empty-${i}`} />),
  ];

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <BackButton onPress={goBack} />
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
          <View style={styles.chips}>
            <FilterChip icon="person-outline" label="From" />
            <FilterChip icon="calendar-today" label="Date" />
          </View>
        </View>

        {shown.length === 0 ? (
          <Text style={[textStyles.label, styles.empty]}>
            {q ? `No HeyPoints match "${query.trim()}".` : "Nothing collected yet. Walk up to a HeyPoint on the map to collect it."}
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
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.xxxl },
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
  chips: { flexDirection: "row", gap: spacing.lg },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  chipText: { ...textStyles.label, fontSize: fontSize.sm },
  empty: { textAlign: "center", color: colors.ink },
  grid: { gap: spacing.xxl },
  gridRow: { flexDirection: "row", justifyContent: "space-between" },
});
