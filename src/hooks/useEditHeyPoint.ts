// Edit mode for the compose card (task 11): loads one of my sent HeyPoints into the draft and
// saves changes. The sender can change the text, photo or location until it's collected.
// Owner: Yinlin.
import { useLayoutEffect, useState } from "react";

import { uploadImageData, type HeyPointEdits } from "../lib/api/heypoints";
import type { PickedImage } from "../lib/pickImage";
import { getDraft, resetDraft } from "./useComposeDraft";
import { useHeyPoints } from "./useHeyPoints";

type Changes = { image: PickedImage | null; text: string; lat: number; lng: number };

/** `keepDraft`: coming back from the map screen, so keep the edit in progress. */
export function useEditHeyPoint(editId?: string, keepDraft = false) {
  const { created, editHeyPoint, nameFor } = useHeyPoints();
  const original = editId ? (created.find((h) => h.id === editId) ?? null) : null;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fill the draft from the saved HeyPoint, before the first paint so the card never shows empty.
  const originalId = original?.id;
  useLayoutEffect(() => {
    if (!editId || !original) return;
    if (keepDraft && getDraft().editId === editId) return;
    resetDraft({ editId, lat: original.lat, lng: original.lng, text: original.text ?? "" });
    // Only when a different HeyPoint loads (originalId), not on every change to it.
  }, [editId, originalId]);

  // Realtime updates `created` when the recipient collects it, so this turns on by itself.
  const blocked = !editId
    ? null
    : !original
      ? "This HeyPoint is gone."
      : original.collected_at
        ? "Already collected, can't edit"
        : null;

  /** `image` is a newly picked photo, or null to keep the current one. Resolves true on success. */
  const save = async ({ image, text, lat, lng }: Changes) => {
    if (!original || blocked) return false;
    setSaving(true);
    setError(null);
    try {
      const changes: HeyPointEdits = {};
      if (text.trim() !== (original.text ?? "")) changes.text = text.trim();
      if (lat !== original.lat || lng !== original.lng) Object.assign(changes, { lat, lng });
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
