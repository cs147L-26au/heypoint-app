import { useEffect, useRef, useState, type RefObject } from "react";
import type MapView from "react-native-maps";

type Item = { key: string; lat: number; lng: number };

/** Screen point for each item's coordinate, worked out once when the item first appears
 *  (the map may move afterwards). `onFail` is called for an item that can't be placed. */
export function useScreenPoints(
  mapRef: RefObject<MapView | null>,
  items: Item[],
  onFail: (key: string) => void,
) {
  const [points, setPoints] = useState<Record<string, { x: number; y: number }>>({});
  const claimed = useRef(new Set<string>());
  const failRef = useRef(onFail);
  failRef.current = onFail;

  useEffect(() => {
    items.forEach((it) => {
      if (claimed.current.has(it.key)) return;
      claimed.current.add(it.key);
      const map = mapRef.current;
      if (!map) return failRef.current(it.key);
      map
        .pointForCoordinate({ latitude: it.lat, longitude: it.lng })
        .then((p) => setPoints((s) => ({ ...s, [it.key]: p })))
        .catch(() => failRef.current(it.key));
    });
  }, [items, mapRef]);

  return points;
}
