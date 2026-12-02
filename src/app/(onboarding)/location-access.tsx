// Location Access (Figma: Location Access card). Shown once after signing up, before username setup.
// OK opens the phone's own permission pop-up; Cancel skips it (the map asks again later).
import * as Location from "expo-location";
import { router } from "expo-router";
import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActionButton } from "../../components/ActionButton";
import { colors, radius, spacing, textStyles } from "../../theme";

// The "!" bubble is the undiscovered map marker (assets/markers).
const BUBBLE = { source: require("../../../assets/markers/marker-undiscovered.png"), width: 57, height: 74 };

const next = () => router.replace("/profile-setup");

export default function LocationAccessScreen() {
  const [asking, setAsking] = useState(false);

  // Whatever they choose in the system pop-up, carry on: the map handles "denied" with its own card.
  const handleOk = async () => {
    setAsking(true);
    try {
      await Location.requestForegroundPermissionsAsync();
    } catch (e) {
      console.warn(e instanceof Error ? e.message : e);
    }
    next();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card}>
        <Image source={BUBBLE.source} style={styles.bubble} />
        <Text style={styles.title} accessibilityRole="header">
          Location Access
        </Text>
        <Text style={styles.body}>
          HeyPoint will need to access your location in the background to allow for you to find and send your
          friends interesting things
        </Text>
        <ActionButton label="OK" variant="info" onPress={handleOk} loading={asking} />
        <Pressable onPress={next} disabled={asking} accessibilityRole="button" hitSlop={spacing.sm} style={({ pressed }) => pressed && styles.pressed}>
          <Text style={[textStyles.button, styles.cancel]}>Cancel</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", paddingHorizontal: spacing.xl, backgroundColor: colors.cyan },
  card: {
    alignItems: "center",
    gap: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.tile,
    backgroundColor: colors.white,
  },
  // Overlaps the card's top-left corner, as in Figma.
  bubble: { position: "absolute", left: -spacing.md, top: -54, width: BUBBLE.width, height: BUBBLE.height },
  title: { ...textStyles.heading, textAlign: "center" },
  body: { ...textStyles.button, textAlign: "center", paddingHorizontal: spacing.md },
  cancel: { color: colors.placeholder },
  pressed: { opacity: 0.7 },
});
