import { StyleSheet } from "react-native";

import { colors, radius, spacing } from "../theme";

// The tab that sticks out above a HeyPointCard (Figma 106:7077). Shared by the card's
// "Send To" tab and BackButton's "tab" variant, so the two always look alike.
export const TAB_WIDTH = 164;
export const TAB_VISIBLE = 32; // how far the tab sticks out above the card
export const TAB_TUCK = spacing.lg; // hidden behind the card, so the tab's bottom corners don't show

export const tabStyles = StyleSheet.create({
  tab: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.ink,
    minWidth: TAB_WIDTH,
    alignSelf: "flex-start",
    height: TAB_VISIBLE + TAB_TUCK,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.button,
    backgroundColor: colors.cyan,
  },
  row: { height: TAB_VISIBLE, flexDirection: "row", alignItems: "center", gap: spacing.xs },
});
