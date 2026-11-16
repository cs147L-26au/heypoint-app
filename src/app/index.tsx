import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { colors, spacing, textStyles } from "../theme";

export default function HomeScreen() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.white,
        gap: spacing.lg,
      }}
    >
      <Text style={textStyles.heading}>Start building your app!</Text>
      {/* Development only: hidden in preview and production builds. */}
      {__DEV__ ? (
        <Link href="/dev" asChild>
          <Pressable>
            <Text style={[textStyles.button, { color: colors.blue }]}>Dev screen</Text>
          </Pressable>
        </Link>
      ) : null}
    </View>
  );
}
