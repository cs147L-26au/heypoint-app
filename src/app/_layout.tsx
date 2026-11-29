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

  // Each screen is reachable only while its guard is true. When a guard is false (at launch, or
  // after signing in, saving a username or signing out), redirectTo says where to go instead.
  // It must be a real screen: a group like "(auth)" has no address of its own ("Unmatched Route").
  const home = !signedIn ? "/welcome" : !hasUsername ? "/location-access" : "/";
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Signed out: Welcome, then Log in or Sign up. (auth)/_layout.tsx makes Welcome the first screen. */}
        <Stack.Protected guard={!signedIn} redirectTo={home}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        {/* New account: Location Access, then pick a username. (onboarding)/_layout.tsx sets that order. */}
        <Stack.Protected guard={signedIn && !hasUsername} redirectTo={home}>
          <Stack.Screen name="(onboarding)" />
        </Stack.Protected>

        <Stack.Protected guard={signedIn && hasUsername} redirectTo={home}>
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
