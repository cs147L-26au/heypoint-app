// When the loading screen may fade out: at least MIN_MS after it appeared, once the font and saved
// login are ready, and (when signed in) the HeyPoint lists have loaded and their photos have
// downloaded. After MAX_MS it fades out anyway, so a slow network or an error can't trap anyone.
import { useEffect, useState } from "react";

import { imageUrls, prefetchImages } from "../lib/prefetchImages";
import type { HeyPoint } from "../types/heypoint";

const MIN_MS = 3000;
const MAX_MS = 8000;

type Input = {
  /** Font and saved login are ready. */
  ready: boolean;
  signedIn: boolean;
  /** The three HeyPoint lists have finished their first load (it worked or it failed). */
  listsLoaded: boolean;
  lists: HeyPoint[][];
};

export function useAppLoading({ ready, signedIn, listsLoaded, lists }: Input): boolean {
  const [minElapsed, setMinElapsed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [imagesDone, setImagesDone] = useState(false);

  useEffect(() => {
    const min = setTimeout(() => setMinElapsed(true), MIN_MS);
    const max = setTimeout(() => setTimedOut(true), MAX_MS);
    return () => {
      clearTimeout(min);
      clearTimeout(max);
    };
  }, []);

  // Once the lists are in, download every photo on them (once; later arrivals load quietly).
  const shouldPreload = ready && signedIn && listsLoaded;
  useEffect(() => {
    if (!shouldPreload || imagesDone) return;
    let active = true;
    prefetchImages(imageUrls(...lists)).then(() => active && setImagesDone(true));
    return () => {
      active = false;
    };
    // `lists` is read once, when loading finishes; HeyPointsProvider prefetches changes after that.
  }, [shouldPreload, imagesDone]);

  const dataReady = !signedIn || (listsLoaded && imagesDone);
  return timedOut || (minElapsed && ready && dataReady);
}
