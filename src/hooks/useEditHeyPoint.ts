// Edit mode for the compose card (task 11): loads one of my sent HeyPoints and saves changes.
// The sender can change the text or photo until the recipient collects it. Owner: Yinlin.
import { useState } from "react";

import { uploadImageData, type HeyPointEdits } from "../lib/api/heypoints";
import type { PickedImage } from "../lib/pickImage";
import { useHeyPoints } from "./useHeyPoints";

export function useEditHeyPoint(editId?: string) {
  const { created, editHeyPoint, nameFor } = useHeyPoints();
  const original = editId ? (created.find((h) => h.id === editId) ?? null) : null;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Realtime updates `created` when the recipient collects it, so this turns on by itself.
  const blocked = !editId
    ? null
    : !original
      ? "This HeyPoint is gone."
      : original.collected_at
        ? "Already collected, can't edit"
        : null;

  /** `image` is a newly picked photo, or null to keep the current one. Resolves true on success. */
  const save = async ({ image, text }: { image: PickedImage | null; text: string }) => {
    if (!original || blocked) return false;
    setSaving(true);
    setError(null);
    try {
      const changes: HeyPointEdits = {};
      if (text.trim() !== (original.text ?? "")) changes.text = text.trim();
      // Upload only when a new photo was picked.
      if (image) changes.image_url = await uploadImageData(image.base64, image.mimeType);
      if (Object.keys(changes).length > 0) await editHeyPoint(original.id, changes);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save your changes. Try again.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    /** True when compose was opened with an editId. */
    editing: editId !== undefined,
    original,
    recipientName: original ? nameFor(original.recipient_id) : "",
    /** Why it can't be edited right now, or null. */
    blocked,
    save,
    saving,
    error,
  };
}
