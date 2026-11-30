// Welcome (Figma: first screen): the HeyPoint wordmark with Log in and Sign up.
// _layout.tsx opens here whenever nobody is signed in.
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Wordmark from "../../../assets/svg/wordmark.svg";
import { ActionButton } from "../../components/ActionButton";
import { colors, spacing } from "../../theme";

// The wordmark with its tagline, at the SVG's own 1639 x 606 shape.
const LOGO_WIDTH = 260;
const LOGO_HEIGHT = LOGO_WIDTH * (606 / 1639);

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.logo} accessible accessibilityRole="header" accessibilityLabel="HeyPoint">
        <Wordmark width={LOGO_WIDTH} height={LOGO_HEIGHT} />
      </View>
      <View style={styles.buttons}>
        <ActionButton label="Log in" variant="collect" onPress={() => router.push("/login")} />
        <ActionButton label="Sign up" variant="collect" onPress={() => router.push("/signup")} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cyan },
  logo: { flex: 1, alignItems: "center", justifyContent: "center" },
  buttons: { alignItems: "center", gap: spacing.lg, paddingBottom: spacing.xxxl * 2 },
});
