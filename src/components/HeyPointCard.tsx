import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, textStyles } from "../theme";
import { BackButton } from "./BackButton";
import { TAB_TUCK, TAB_VISIBLE, tabStyles } from "./cardTab";

export type HeyPointCardTab = "sendTo" | "exit";

type Props = {
  /** Leave out for a card with no tab, as on the inventory detail (163:1907). */
  tab?: HeyPointCardTab;
  /** Friend's name, shown on the sendTo tab. (The view card shows "From: name" inside the card.) */
  name?: string;
  /** Press handler for the sendTo tab. The exit tab is a BackButton and goes back by itself. */
  onTabPress?: () => void;
  /** Replaces the name after "Send To:", e.g. a text field for typing a recipient. */
  tabInput?: ReactNode;
  /** Sits across the card's top edge on the right, e.g. a TrashButton. */
  topRight?: ReactNode;
  children: ReactNode;
};

// Figma: component 106:7077; compose cards 163:1900-163:1903; view card 156:1903.
// The card fills its parent's width; screens set the width (about 296 px in Figma).
// Tab size and look live in ./cardTab; the exit tab is BackButton's "tab" variant.
const sendTo = { icon: "person-outline", text: (name?: string) => `Send To: ${name ?? ""}` } as const;

export function HeyPointCard({ tab, name, onTabPress, tabInput, topRight, children }: Props) {
  return (
    <View style={styles.container}>
      {tab === "exit" ? (
        <BackButton variant="tab" />
      ) : tab === "sendTo" && tabInput ? (
        <View style={tabStyles.tab}>
          <View style={tabStyles.row}>
            <MaterialIcons name={sendTo.icon} size={18} color={colors.ink} />
            <Text style={textStyles.label}>{sendTo.text()}</Text>
            {tabInput}
          </View>
        </View>
      ) : tab === "sendTo" ? (
        <Pressable
          onPress={onTabPress}
          disabled={!onTabPress}
          accessibilityRole={onTabPress ? "button" : "text"}
          style={({ pressed }) => [tabStyles.tab, pressed && styles.pressed]}
        >
          <View style={tabStyles.row}>
            <MaterialIcons name={sendTo.icon} size={18} color={colors.ink} />
            <Text style={textStyles.label} numberOfLines={1}>
              {sendTo.text(name)}
            </Text>
          </View>
        </Pressable>
      ) : null}

      <View style={[styles.card, tab && styles.cardBelowTab]}>{children}</View>

      {topRight ? (
        // Zero-height anchor on the card's top edge: its child is centered on that line, whatever its size.
        <View style={[styles.topRight, { top: tab ? TAB_VISIBLE : 0 }]}>{topRight}</View>
      ) : null}
    </View>
  );
}

const outline = { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.ink } as const;

const styles = StyleSheet.create({
  container: { alignSelf: "stretch" },
  card: {
    ...outline,
    padding: spacing.lg,
    paddingTop: spacing.xxxl, // extra room above the content, so the card stands taller
    gap: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.cyan,
    overflow: "hidden",
  },
  cardBelowTab: { marginTop: -TAB_TUCK },
  topRight: { position: "absolute", right: spacing.xl, height: 0, justifyContent: "center" },
  pressed: { opacity: 0.7 },
});
