import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import NotificationFace from "../../assets/svg/notification-face.svg";
import { colors, radius, spacing, textStyles } from "../theme";

type Props = {
  /** Photo of a collected HeyPoint. Leave out for an empty slot. */
  imageUri?: string;
  /** A collected HeyPoint with no photo (text only): shows the HeyPoint smiley instead. */
  textOnly?: boolean;
  /** Shown in a grey strip along the bottom, e.g. "11/29/26". */
  date?: string;
  /** A reply I haven't opened: a small yellow dot in the top-right corner. */
  unread?: boolean;
  onPress?: () => void;
};

// Figma: inventory grid tiles (163:1899). Empty tiles are white with a grey strip
// down the left and across the top, like the back of a photo.
const STRIP = 12;
// The smiley (Figma "Notification Face", 43:24) at its SVG's own 426 x 429 shape.
const FACE = { width: 44, height: 44 * (429 / 426) };
const DATE_STRIP = 20;

export function InventoryTile({ imageUri, textOnly = false, date, unread = false, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={
        imageUri || textOnly
          ? `Open HeyPoint${date ? `, ${date}` : ""}${unread ? ", new reply" : ""}`
          : "Empty inventory slot"
      }
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : textOnly ? (
        <View style={[styles.center, date ? { paddingBottom: DATE_STRIP } : null]}>
          <NotificationFace width={FACE.width} height={FACE.height} />
        </View>
      ) : (
        <>
          <View style={styles.stripLeft} />
          <View style={styles.stripTop} />
        </>
      )}
      {date && (imageUri || textOnly) ? (
        <View style={styles.date}>
          <MaterialIcons name="calendar-today" size={12} color={colors.ink} />
          <Text style={[textStyles.label, styles.dateText]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {date}
          </Text>
        </View>
      ) : null}
      {unread && (imageUri || textOnly) ? <View style={styles.unreadDot} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 90,
    height: 85,
    borderRadius: radius.tile,
    overflow: "hidden",
    backgroundColor: colors.white,
  },
  stripLeft: { position: "absolute", left: 0, top: 0, bottom: 0, width: STRIP, backgroundColor: colors.placeholder },
  stripTop: { position: "absolute", left: STRIP, top: 0, right: 0, height: STRIP, backgroundColor: colors.placeholder },
  // Grey strip along the bottom with the date, over the photo (Figma inventory tile).
  date: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: DATE_STRIP,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.placeholder,
  },
  dateText: { flex: 1, textAlign: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.7 },
  unreadDot: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    width: 12,
    height: 12,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.yellowBorder,
    backgroundColor: colors.yellow,
  },
});
