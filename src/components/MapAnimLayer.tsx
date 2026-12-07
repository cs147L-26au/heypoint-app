import type { RefObject } from "react";
import { StyleSheet, View } from "react-native";
import type MapView from "react-native-maps";

import { removePoof, usePoofs } from "../hooks/poofStore";
import { useScreenPoints } from "../hooks/useScreenPoints";
import { PoofEffect } from "./PoofEffect";

/** Plays the delete poofs above the MapView. Ignores touches. */
export function MapAnimLayer({ mapRef }: { mapRef: RefObject<MapView | null> }) {
  const poofs = usePoofs();
  const points = useScreenPoints(mapRef, poofs, removePoof);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {poofs.map((p) =>
        points[p.key] ? <PoofEffect key={p.key} {...points[p.key]} onDone={() => removePoof(p.key)} /> : null,
      )}
    </View>
  );
}
