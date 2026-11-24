import { router, type Href } from "expo-router";

// Go back one screen. If there is nothing to go back to (the screen was opened directly,
// e.g. from the dev screen), replace it with `fallback` instead. Used by BackButton and by
// screens that close themselves in code (view card, inventory detail).
export function goBack(fallback: Href = "/") {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
