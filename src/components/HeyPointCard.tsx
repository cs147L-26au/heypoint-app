import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, textStyles } from "../theme";

export type HeyPointCardTab = "sendTo" | "exit";

type Props = {
  /** Leave out for a card with no tab, as on the inventory detail (163:1907). */
  tab?: HeyPointCardTab;
  /** Friend's name, shown on the sendTo tab. (The view card shows "From: name" inside the card.) */
  name?: string;
  onTabPress?: () => void;
  /** Replaces the name after "Send To:", e.g. a text field for typing a recipient. */
  tabInput?: ReactNode;
  /** Sits across the card's top edge on the right, e.g. a TrashButton. */
  topRight?: ReactNode;
  children: ReactNode;
};

// Figma: component 106:7077; compose cards 163:1900-163:1903; view card 156:1903.
// The card fills its parent's width; screens set the width (about 296 px in Figma).
const TAB_WIDTH = 164;
const TAB_VISIBLE = 32; // how far the tab sticks out above the card
const TAB_TUCK = spacing.lg; // hidden behind the card, so the tab's bottom corners don't show

const tabs = {
  sendTo: { icon: "person-outline", text: (name?: string) => `Send To: ${name ?? ""}` },
  exit: { icon: "arrow-left", text: () => "Exit" },
} as const;

export function HeyPointCard({ tab, name, onTabPress, tabInput, topRight, children }: Props) {
  const t = tab ? tabs[tab] : null;

  return (
    <View style={styles.container}>
      {t && tabInput ? (
        <View style={styles.tab}>
          <View style={styles.tabRow}>
            <MaterialIcons name={t.icon} size={18} color={colors.ink} />
            <Text style={textStyles.label}>{t.text()}</Text>
            {tabInput}
          </View>
        </View>
      ) : t ? (
        <Pressable
          onPress={onTabPress}
          disabled={!onTabPress}
          accessibilityRole={onTabPress ? "button" : "text"}
          style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
        >
          <View style={styles.tabRow}>
            <MaterialIcons name={t.icon} size={18} color={colors.ink} />
            <Text style={textStyles.label} numberOfLines={1}>
              {t.text(name)}
            </Text>
          </View>
        </Pressable>
      ) : null}

      <View style={[styles.card, t && styles.cardBelowTab]}>{children}</View>

      {topRight ? (
        // Zero-height anchor on the card's top edge: its child is centered on that line, whatever its size.
        <View style={[styles.topRight, { top: t ? TAB_VISIBLE : 0 }]}>{topRight}</View>
      ) : null}
    </View>
  );
}

const outline = { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.ink } as const;

const styles = StyleSheet.create({
  container: { alignSelf: "stretch" },
  tab: {
    ...outline,
    minWidth: TAB_WIDTH,
    alignSelf: "flex-start",
    height: TAB_VISIBLE + TAB_TUCK,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.button,
    backgroundColor: colors.cyan,
  },
  tabRow: { height: TAB_VISIBLE, flexDirection: "row", alignItems: "center", gap: spacing.xs },
  card: {
    ...outline,
    padding: spacing.lg,
    paddingTop: spacing.xxl,
    gap: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.cyan,
    overflow: "hidden",
  },
  cardBelowTab: { marginTop: -TAB_TUCK },
  topRight: { position: "absolute", right: spacing.xl, height: 0, justifyContent: "center" },
  pressed: { opacity: 0.7 },
});
