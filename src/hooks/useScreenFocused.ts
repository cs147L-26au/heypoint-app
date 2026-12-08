// Whether the screen this component is on is the one showing (not covered by another screen).
// Right from the first render, unlike useFocusEffect alone.
import { useFocusEffect, useNavigation } from "expo-router";
import { useCallback, useState } from "react";

export function useScreenFocused(): boolean {
  const navigation = useNavigation();
  const [focused, setFocused] = useState(() => navigation.isFocused());
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  return focused;
}
