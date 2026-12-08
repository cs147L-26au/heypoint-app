// Android only: pin pops waiting to play above the map. Google Maps on Android draws each marker
// as a still picture, so animating the marker itself left it stuck invisible (at the pop's
// starting size). Instead the marker stays hidden while MapAnimLayer plays a copy of the pin
// popping at its spot, then `onDone` shows the real marker. See HeyPointMarker.
import { useSyncExternalStore } from "react";

import type { PinType } from "../components/pinArt";

export type PinPop = { key: string; lat: number; lng: number; type: PinType; onDone: () => void };

let pops: PinPop[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function addPinPop(pop: Omit<PinPop, "key">) {
  pops = [...pops, { ...pop, key: `${Date.now()}-${Math.random()}` }];
  emit();
}

/** Ends a pop (finished, or it couldn't be placed) and shows the real marker. */
export function finishPinPop(key: string) {
  const pop = pops.find((p) => p.key === key);
  if (!pop) return;
  pops = pops.filter((p) => p.key !== key);
  emit();
  pop.onDone();
}

export function usePinPops(): PinPop[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    () => pops,
  );
}
