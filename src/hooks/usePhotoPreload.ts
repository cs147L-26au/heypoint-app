// Gets HeyPoint photos ready. At launch, once the lists are in, the photos most likely to be opened
// first (src/lib/priorityImages.ts) are warmed behind the loading screen (PhotoWarmup) and the loading
// screen waits for them; every other photo downloads in the background afterward. Photos on HeyPoints
// that arrive later download quietly too.
import { useCallback, useEffect, useRef, useState } from "react";

import { lastKnownPosition } from "../lib/lastKnownPosition";
import { imageUrls, prefetchImages } from "../lib/prefetchImages";
import { splitImages } from "../lib/priorityImages";
import type { HeyPoint } from "../types/heypoint";

type Lists = { undiscovered: HeyPoint[]; collected: HeyPoint[]; created: HeyPoint[] };

export function usePhotoPreload({ active, lists }: { active: boolean; lists: Lists }) {
  /** Photos being warmed behind the loading screen. */
  const [warmup, setWarmup] = useState<string[]>([]);
  const [priorityDone, setPriorityDone] = useState(false);

  const listsRef = useRef(lists);
  listsRef.current = lists;
  const started = useRef(false);
  /** The photos have been sorted into priority and rest (`seen` is complete). */
  const sorted = useRef(false);
  const finished = useRef(false); // the loading screen is gone
  const priorityRef = useRef<string[]>([]);
  const restRef = useRef<string[]>([]);
  const priorityHandled = useRef(false);
  /** Every address already handled, so later changes only download what's new. */
  const seen = useRef(new Set<string>());

  /** The priority photos are ready (or there are none): let the rest download in the background. */
  const onWarmupDone = useCallback(() => {
    if (priorityHandled.current) return;
    priorityHandled.current = true;
    setPriorityDone(true);
    void prefetchImages(restRef.current);
  }, []);

  // The first time the lists are in: sort the photos, and warm the priority ones.
  useEffect(() => {
    if (!active || started.current) return;
    started.current = true;
    (async () => {
      // Late sign-in, after the loading screen: no warm-up, just download everything.
      const position = finished.current ? null : await lastKnownPosition();
      const { priority, rest } = splitImages(listsRef.current, position);
      [...priority, ...rest].forEach((u) => seen.current.add(u));
      sorted.current = true;
      priorityRef.current = priority;
      restRef.current = rest;
      if (finished.current) {
        priorityHandled.current = true;
        void prefetchImages([...priority, ...rest]);
        return;
      }
      setWarmup(priority);
      if (priority.length === 0) onWarmupDone();
    })();
  }, [active, onWarmupDone]);

  // Photos on HeyPoints that arrive (or change) later: download quietly.
  const { undiscovered, collected, created } = lists;
  useEffect(() => {
    if (!sorted.current) return;
    const fresh = imageUrls(undiscovered, collected, created).filter((u) => !seen.current.has(u));
    if (fresh.length === 0) return;
    fresh.forEach((u) => seen.current.add(u));
    void prefetchImages(fresh);
  }, [undiscovered, collected, created]);

  /** The loading screen is going. Stops the warm-up; anything it didn't finish downloads in the background. */
  const finish = useCallback(() => {
    finished.current = true;
    setWarmup([]);
    if (sorted.current && !priorityHandled.current) {
      priorityHandled.current = true;
      void prefetchImages([...priorityRef.current, ...restRef.current]);
    }
  }, []);

  return { warmup, onWarmupDone, priorityDone, finish };
}
