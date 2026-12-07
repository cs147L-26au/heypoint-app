// Sends a composed HeyPoint: uploads its image if it has one, then saves the row.
import { useState } from "react";

import { useSession } from "../context/SessionContext";
import { uploadImageData } from "../lib/api/heypoints";
import type { PickedImage } from "../lib/pickImage";
import { armNextCreated, clearNextCreated } from "./popInStore";
import { createHeyPoint } from "./useHeyPoints";
import type { HeyPoint } from "../types/heypoint";

export type HeyPointDraft = {
  lat: number;
  lng: number;
  recipientId: string;
  /** From pickImage; its base64 data is what gets uploaded. */
  /** Optional; leave out (or null) to send text only. */
  image?: PickedImage | null;
  text: string;
};

export type UseSendHeyPointResult = {
  /** Resolves with the saved HeyPoint, or null if it failed (see error). */
  send: (draft: HeyPointDraft) => Promise<HeyPoint | null>;
  sending: boolean;
  error: string | null;
};

/** Saving goes through the shared HeyPoints store, so the new pin shows on the map right away. */
export function useSendHeyPoint(): UseSendHeyPointResult {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { userId } = useSession();

  const send = async (draft: HeyPointDraft) => {
    if (!userId) {
      setError("You're signed out. Sign in again to send.");
      return null;
    }
    setSending(true);
    setError(null);
    try {
      const imageUrl = draft.image
        ? await uploadImageData(draft.image.base64, draft.image.mimeType)
        : null;
      armNextCreated(); // the new pin pops up on the map
      const created = await createHeyPoint({
        sender_id: userId,
        recipient_id: draft.recipientId,
        lat: draft.lat,
        lng: draft.lng,
        text: draft.text.trim(),
        image_url: imageUrl,
      });
      setTimeout(clearNextCreated, 3000); // its marker has mounted by then; nothing else may pop
      return created;
    } catch (e) {
      // The API functions throw readable messages, e.g. "Couldn't upload the image: ...".
      clearNextCreated();
      setError(e instanceof Error ? e.message : "Couldn't send the HeyPoint. Try again.");
      return null;
    } finally {
      setSending(false);
    }
  };

  return { send, sending, error };
}
