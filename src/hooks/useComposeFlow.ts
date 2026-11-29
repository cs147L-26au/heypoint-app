// Everything the compose card does besides drawing itself: the draft, sending a new HeyPoint or
// saving an edit, throwing the draft away, and going to the map screen to change the location.
// Owner: Yinlin.
import { router } from "expo-router";

import { goBack } from "../lib/nav";
import { showToast } from "../lib/toast";
import { useComposeDraft } from "./useComposeDraft";
import { useEditHeyPoint } from "./useEditHeyPoint";
import { useSendHeyPoint } from "./useSendHeyPoint";

export type ComposeParams = {
  /** Only when compose is opened directly (e.g. from the dev screen); place.tsx uses the draft. */
  lat?: string;
  lng?: string;
  /** Set by the view card's Edit button (task 11). */
  editId?: string;
  /** "1" when coming back from the map screen after changing an edit's location. */
  fromPlace?: string;
};

const toNumber = (s?: string) => (s && Number.isFinite(Number(s)) ? Number(s) : null);

/** Closes the compose card and the map screen behind it, back to the home map. */
function backToMap() {
  if (router.canDismiss()) router.dismissAll();
  else router.replace("/"); // opened directly, e.g. from the dev screen
}

export function useComposeFlow(params: ComposeParams) {
  const draft = useComposeDraft();
  const edit = useEditHeyPoint(params.editId, params.fromPlace === "1");
  const { send, sending: sendBusy, error: sendError } = useSendHeyPoint();

  const lat = draft.lat ?? toNumber(params.lat);
  const lng = draft.lng ?? toNumber(params.lng);
  const hasPin = lat !== null && lng !== null;
  // The photo is optional; text is required (a HeyPoint needs at least one of the two).
  const hasText = draft.text.trim().length > 0;
  const canSend = edit.editing ? hasText && hasPin && !edit.blocked : hasPin && draft.recipient !== null && hasText;

  /** Sends the new HeyPoint, or saves the edit, then closes. On failure the draft stays. */
  const submit = async () => {
    if (!canSend || lat === null || lng === null) return;
    if (edit.editing) {
      if (!(await edit.save({ image: draft.image, text: draft.text, lat, lng }))) return;
      showToast("HeyPoint updated");
      goBack();
      return;
    }
    if (!draft.recipient) return;
    const saved = await send({ lat, lng, recipientId: draft.recipient.id, image: draft.image, text: draft.text });
    if (!saved) return;
    showToast("HeyPoint sent");
    backToMap();
  };

  // Delete (new) or Cancel (edit): leave right away. The next new HeyPoint or edit starts a fresh
  // draft, so it isn't cleared here (that would blank the card while it fades out).
  const discard = () => (edit.editing ? goBack() : backToMap());

  /** New HeyPoint: the map screen is right under this card. Edit: open it on the saved spot. */
  const changeLocation = () => {
    if (!edit.editing) {
      if (router.canGoBack()) router.back();
      return;
    }
    router.replace({
      pathname: "/create/place",
      params: { editId: params.editId, lat: String(lat ?? ""), lng: String(lng ?? "") },
    });
  };

  return {
    draft,
    edit,
    hasPin,
    canSend,
    sending: sendBusy || edit.saving,
    error: edit.editing ? (edit.error ?? edit.blocked) : sendError,
    submit,
    discard,
    changeLocation,
  };
}
