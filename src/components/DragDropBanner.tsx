import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, textStyles } from "../theme";

type Props = {
  text: string;
};

// Figma: "Drag and Drop" banner at the top of the place-pin screen (129:9977), 248 px wide.
export function DragDropBanner({ text }: Props) {
  return (
    <View style={styles.banner} accessibilityRole="header">
      <Text style={styles.text} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignSelf: "center",
    minWidth: 248,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderRadius: radius.full,
    backgroundColor: colors.cyan,
    alignItems: "center",
  },
  text: { ...textStyles.title, color: colors.cream },
});
