// Tiny store of "poofs" waiting to play on the map: a deleted HeyPoint's spot. The view card
// adds one, PoofLayer (on the map) plays and removes it.
import { useSyncExternalStore } from "react";

export type Poof = { key: string; lat: number; lng: number };

let poofs: Poof[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function addPoof(lat: number, lng: number): string {
  const key = `${Date.now()}-${Math.random()}`;
  poofs = [...poofs, { key, lat, lng }];
  emit();
  return key;
}

export function removePoof(key: string) {
  poofs = poofs.filter((p) => p.key !== key);
  emit();
}

export function usePoofs(): Poof[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    () => poofs,
  );
}
