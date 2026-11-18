// Sends a composed HeyPoint: uploads its image, then saves the row.
import { useState } from "react";

import { createHeyPoint, uploadImage } from "../lib/api/heypoints";
import { CURRENT_USER } from "../lib/testUsers";
import type { HeyPoint } from "../types/heypoint";

export type HeyPointDraft = {
  lat: number;
  lng: number;
  recipientId: string;
  /** Local URI from the image picker. */
  imageUri: string;
  text: string;
};

export type UseSendHeyPointResult = {
  /** Resolves with the saved HeyPoint, or null if it failed (see error). */
  send: (draft: HeyPointDraft) => Promise<HeyPoint | null>;
  sending: boolean;
  error: string | null;
};

/**
 * TODO(Sprint 2): once HeyPointsContext lands, call its createHeyPoint instead of the API
 * directly, so the new pin shows up on the map right away.
 */
export function useSendHeyPoint(): UseSendHeyPointResult {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async (draft: HeyPointDraft) => {
    setSending(true);
    setError(null);
    try {
      const imageUrl = await uploadImage(draft.imageUri);
      return await createHeyPoint({
        sender_id: CURRENT_USER.id,
        recipient_id: draft.recipientId,
        lat: draft.lat,
        lng: draft.lng,
        text: draft.text.trim(),
        image_url: imageUrl,
      });
    } catch (e) {
      // The API functions throw readable messages, e.g. "Couldn't upload the image: ...".
      setError(e instanceof Error ? e.message : "Couldn't send the HeyPoint. Try again.");
      return null;
    } finally {
      setSending(false);
    }
  };

  return { send, sending, error };
}
