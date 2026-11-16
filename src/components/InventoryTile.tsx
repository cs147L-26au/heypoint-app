import { Image, Pressable, StyleSheet, View } from "react-native";

import { colors, radius } from "../theme";

type Props = {
  /** Photo of a collected HeyPoint. Leave out for an empty slot. */
  imageUri?: string;
  onPress?: () => void;
};

// Figma: inventory grid tiles (163:1899). Empty tiles are white with a grey strip
// down the left and across the top, like the back of a photo.
const STRIP = 12;

export function InventoryTile({ imageUri, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={imageUri ? "Open HeyPoint" : "Empty inventory slot"}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <>
          <View style={styles.stripLeft} />
          <View style={styles.stripTop} />
        </>
      )}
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
  pressed: { opacity: 0.7 },
});
