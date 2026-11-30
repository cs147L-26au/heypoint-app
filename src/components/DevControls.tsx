import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useSession } from "../context/SessionContext";
import { colors, radius, spacing, textStyles } from "../theme";

const TOGGLE_SIZE = 28;
const ICON_SIZE = 16;

// TEMPORARY, development only: the Dev screen link and a quick Sign out. The small toggle
// above them hides both so demo recordings look clean. Remove before release.
export function DevControls() {
  const { signOut } = useSession();
  const [visible, setVisible] = useState(true);

  return (
    <View style={styles.column}>
      <Pressable
        onPress={() => setVisible((v) => !v)}
        accessibilityRole="switch"
        accessibilityLabel="Show dev controls"
        accessibilityState={{ checked: visible }}
        hitSlop={spacing.sm}
        style={({ pressed }) => [styles.toggle, !visible && styles.faded, pressed && styles.pressed]}
      >
        <MaterialIcons name={visible ? "code" : "code-off"} size={ICON_SIZE} color={colors.ink} />
      </Pressable>
      {visible ? (
        <>
          <Pressable onPress={() => router.push("/dev")} accessibilityRole="link" style={styles.link}>
            <Text style={textStyles.label}>Dev</Text>
          </Pressable>
          <Pressable onPress={() => void signOut()} accessibilityRole="button" style={styles.link}>
            <Text style={textStyles.label}>Sign out</Text>
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  column: { alignItems: "flex-start", gap: spacing.sm },
  toggle: {
    width: TOGGLE_SIZE,
    height: TOGGLE_SIZE,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  // Barely visible while hidden, so it doesn't show up in the recording.
  faded: { opacity: 0.15 },
  pressed: { opacity: 0.7 },
  link: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.button,
  },
});
