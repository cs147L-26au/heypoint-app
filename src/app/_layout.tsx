import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { Toast } from "../components/Toast";
import { HeyPointsProvider } from "../context/HeyPointsContext";
import { SessionProvider, useSession } from "../context/SessionContext";
import { fonts } from "../theme";

// Keep the splash screen up until the font and the saved login have loaded.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SessionProvider>
      <HeyPointsProvider>
        <RootStack />
      </HeyPointsProvider>
    </SessionProvider>
  );
}

function RootStack() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.display]: require("../../assets/fonts/Boldonse-Regular.ttf"),
  });
  const { session, profile, loading } = useSession();

  const ready = (fontsLoaded || fontError !== null) && !loading;

  useEffect(() => {
    if (fontError) {
      console.warn("Boldonse failed to load; using the system font.", fontError);
    }
  }, [fontError]);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) {
    return null;
  }

  const signedIn = session !== null;
  const hasUsername = Boolean(profile?.username);

  // Each screen is reachable only while its guard is true; when a guard changes (signing in,
  // saving a username, signing out), Expo Router moves to the first screen that's allowed.
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="login" />
        </Stack.Protected>

        <Stack.Protected guard={signedIn && !hasUsername}>
          <Stack.Screen name="profile-setup" />
        </Stack.Protected>

        <Stack.Protected guard={signedIn && hasUsername}>
          <Stack.Screen name="index" />
          <Stack.Screen name="create/place" />
          {/* Cards that Figma shows floating over the map: the screen behind stays visible. */}
          <Stack.Screen name="create/compose" options={cardOverMap} />
          <Stack.Screen name="heypoint/[id]" options={cardOverMap} />
          <Stack.Screen name="inventory/index" />
          <Stack.Screen name="inventory/[id]" />
          <Stack.Screen name="friends" />
          <Stack.Screen name="dev" />
        </Stack.Protected>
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
