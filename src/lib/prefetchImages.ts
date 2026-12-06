// Downloads HeyPoint photos ahead of time so a card opens with its photo already there.
// Image.prefetch fills the same cache the card's <Image> reads from. It follows the server's cache
// headers (Supabase sends about an hour), so this helps during a session; it isn't offline storage.
import { Image } from "react-native";

import type { HeyPoint } from "../types/heypoint";

/** One download per address, shared by everyone who asks (the loading screen and the provider). */
const requests = new Map<string, Promise<void>>();

/** The photo addresses on these HeyPoints, without duplicates. */
export function imageUrls(...lists: HeyPoint[][]): string[] {
  const urls = new Set<string>();
  for (const list of lists) for (const h of list) if (h.image_url) urls.add(h.image_url);
  return [...urls];
}

/** Resolves when every photo has downloaded or failed. A failure never rejects, and is retried next time. */
export async function prefetchImages(urls: string[]): Promise<void> {
  await Promise.all(
    urls.map((url) => {
      let request = requests.get(url);
      if (!request) {
        request = Image.prefetch(url).then(
          (ok) => {
            if (!ok) requests.delete(url);
          },
          () => void requests.delete(url),
        );
        requests.set(url, request);
      }
      return request;
    }),
  );
}
