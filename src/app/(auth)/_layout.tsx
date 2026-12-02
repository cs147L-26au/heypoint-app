// Signed-out screens. The root layout shows this group only while nobody is signed in.
import { Stack } from "expo-router";

// Always open on Welcome. Without an anchor, Expo Router would pick the route with the shortest
// name (login), not the first one listed.
export const unstable_settings = { anchor: "welcome" };

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
    </Stack>
  );
}
