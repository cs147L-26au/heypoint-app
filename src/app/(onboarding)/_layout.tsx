// First-time setup after signing up. The root layout shows this group while the account has no username.
import { Stack } from "expo-router";

// Always start with Location Access, then username setup. Without an anchor, Expo Router would
// pick the route with the shortest name (profile-setup) and skip Location Access.
export const unstable_settings = { anchor: "location-access" };

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="location-access" />
      <Stack.Screen name="profile-setup" />
    </Stack>
  );
}
