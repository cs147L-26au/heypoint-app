import type { RefObject } from "react";
import { StyleSheet, View } from "react-native";
import type MapView from "react-native-maps";

import { finishPinPop, usePinPops } from "../hooks/pinPopStore";
import { removePoof, usePoofs } from "../hooks/poofStore";
import { useScreenFocused } from "../hooks/useScreenFocused";
import { useScreenPoints } from "../hooks/useScreenPoints";
import { PinPopEffect } from "./PinPopEffect";
import { PoofEffect } from "./PoofEffect";

/** Plays the delete poofs, and on Android the pin pops, above the MapView. Ignores touches. */
export function MapAnimLayer({ mapRef }: { mapRef: RefObject<MapView | null> }) {
  const poofs = usePoofs();
  const points = useScreenPoints(mapRef, poofs, removePoof);
  // A pin sent from compose is added while the pin-drop screen still covers the map, and a
  // collected one while the card is fading out: wait until the map is showing to play its pop.
  const mapShowing = useScreenFocused();
  const pops = usePinPops();
  const popPoints = useScreenPoints(mapRef, mapShowing ? pops : [], finishPinPop);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {poofs.map((p) =>
        points[p.key] ? <PoofEffect key={p.key} {...points[p.key]} onDone={() => removePoof(p.key)} /> : null,
      )}
      {pops.map((p) =>
        mapShowing && popPoints[p.key] ? (
          <PinPopEffect key={p.key} {...popPoints[p.key]} type={p.type} onDone={() => finishPinPop(p.key)} />
        ) : null,
      )}
    </View>
  );
}
