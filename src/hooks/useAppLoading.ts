// When the loading screen may fade out: at least MIN_MS after it appeared, once the font and saved
// login are ready, and (when signed in) the HeyPoint lists have loaded and the priority photos are
// ready (usePhotoPreload). After MAX_MS it fades out anyway, so a slow network or an error can't trap
// anyone.
import { useEffect, useState } from "react";

const MIN_MS = 3000;
const MAX_MS = 8000;

type Input = {
  /** Font and saved login are ready. */
  ready: boolean;
  signedIn: boolean;
  /** The three HeyPoint lists have finished their first load (it worked or it failed). */
  listsLoaded: boolean;
  /** The priority photos are ready, or there are none. */
  photosReady: boolean;
};

export function useAppLoading({ ready, signedIn, listsLoaded, photosReady }: Input): boolean {
  const [minElapsed, setMinElapsed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const min = setTimeout(() => setMinElapsed(true), MIN_MS);
    const max = setTimeout(() => setTimedOut(true), MAX_MS);
    return () => {
      clearTimeout(min);
      clearTimeout(max);
    };
  }, []);

  const dataReady = !signedIn || (listsLoaded && photosReady);
  return timedOut || (minElapsed && ready && dataReady);
}
