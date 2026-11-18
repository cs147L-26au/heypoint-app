import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { Toast } from "../components/Toast";
import { fonts } from "../theme";

// Keep the splash screen up until the font has loaded.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.display]: require("../../assets/fonts/Boldonse-Regular.ttf"),
  });

  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (fontError) {
      console.warn(
        "Boldonse failed to load; using the system font.",
        fontError,
      );
    }
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready, fontError]);

  if (!ready) {
    return null;
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Cards that Figma shows floating over the map: the screen behind stays visible. */}
        <Stack.Screen name="heypoint/[id]" options={cardOverMap} />
        <Stack.Screen name="create/compose" options={cardOverMap} />
      </Stack>
      {/* After the Stack so it floats over every screen, e.g. "HeyPoint sent". */}
      <Toast />
    </>
  );
}

const cardOverMap = {
  presentation: "transparentModal",
  animation: "fade",
  contentStyle: { backgroundColor: "transparent" },
} as const;
