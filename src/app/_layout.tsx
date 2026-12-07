import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { LoadingScreen } from "../components/LoadingScreen";
import { PhotoWarmup } from "../components/PhotoWarmup";
import { Toast } from "../components/Toast";
import { HeyPointsProvider, useHeyPoints } from "../context/HeyPointsContext";
import { SessionProvider, useSession } from "../context/SessionContext";
import { useAppLoading } from "../hooks/useAppLoading";
import { usePhotoPreload } from "../hooks/usePhotoPreload";
import { fonts } from "../theme";

// Keep the native splash up only until the loading screen (a bouncing HeyPoint, drawn by the app) is
// on screen. That screen then stays until the font, the saved login and, when signed in, the
// HeyPoints and their photos have loaded.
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
  const { session, profile, loading, userId } = useSession();
  const hp = useHeyPoints();

  const ready = (fontsLoaded || fontError !== null) && !loading;

  useEffect(() => {
    if (fontError) {
      console.warn("Boldonse failed to load; using the system font.", fontError);
    }
  }, [fontError]);

  // Photos most likely to be opened first are warmed behind the loading screen; the rest download after.
  const photos = usePhotoPreload({
    active: ready && userId !== null && hp.loaded,
    lists: { undiscovered: hp.undiscovered, collected: hp.collected, created: hp.created },
  });
  const loadingDone = useAppLoading({
    ready,
    signedIn: userId !== null,
    listsLoaded: hp.loaded,
    photosReady: photos.priorityDone,
  });
  const { finish: finishPhotos } = photos;
  useEffect(() => {
    if (loadingDone) finishPhotos();
  }, [loadingDone, finishPhotos]);
  const loadingScreen = <LoadingScreen done={loadingDone} onShown={() => void SplashScreen.hideAsync()} />;

  const signedIn = session !== null;
  const hasUsername = Boolean(profile?.username);

  // Each screen is reachable only while its guard is true. When a guard is false (at launch, or
  // after signing in, saving a username or signing out), redirectTo says where to go instead.
  // It must be a real screen: a group like "(auth)" has no address of its own ("Unmatched Route").
  const home = !signedIn ? "/welcome" : !hasUsername ? "/location-access" : "/";
  // Until the font and login are ready there is nothing to show but the loading screen. It is always
  // the last child in the same place, so it keeps bouncing without restarting when the app appears.
  return (
    <>
      {ready ? (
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
      ) : null}
      {/* Hidden, behind the loading screen; removed as soon as that starts to fade. */}
      {loadingDone ? null : <PhotoWarmup urls={photos.warmup} onDone={photos.onWarmupDone} />}
      {/* Last, so it covers everything until it fades out. */}
      {loadingScreen}
    </>
  );
}

const cardOverMap = {
  presentation: "transparentModal",
  animation: "fade",
  contentStyle: { backgroundColor: "transparent" },
} as const;
