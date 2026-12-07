import { useEffect, useState, type RefObject } from "react";
import { StyleSheet, View } from "react-native";
import type MapView from "react-native-maps";

import { removePoof, usePoofs } from "../hooks/poofStore";
import { PoofEffect } from "./PoofEffect";

type Placed = { key: string; x: number; y: number };

/** Plays a poof over the map for each deleted HeyPoint. Sits above the MapView, ignores touches. */
export function PoofLayer({ mapRef }: { mapRef: RefObject<MapView | null> }) {
  const poofs = usePoofs();
  const [placed, setPlaced] = useState<Placed[]>([]);

  // Turn each new poof's coordinate into a screen point once (the map may move afterwards).
  useEffect(() => {
    poofs.forEach((p) => {
      if (placed.some((q) => q.key === p.key)) return;
      setPlaced((s) => [...s, { key: p.key, x: NaN, y: NaN }]); // claim it so it's placed once
      mapRef.current
        ?.pointForCoordinate({ latitude: p.lat, longitude: p.lng })
        .then(({ x, y }) => setPlaced((s) => s.map((q) => (q.key === p.key ? { ...q, x, y } : q))))
        .catch(() => removePoof(p.key));
    });
  }, [poofs, placed, mapRef]);

  const done = (key: string) => {
    removePoof(key);
    setPlaced((s) => s.filter((q) => q.key !== key));
  };

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {placed
        .filter((q) => !Number.isNaN(q.x))
        .map((q) => (
          <PoofEffect key={q.key} x={q.x} y={q.y} onDone={() => done(q.key)} />
        ))}
    </View>
  );
}
