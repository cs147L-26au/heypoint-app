// The HeyPoint being composed or edited, kept outside the screens so it survives switching
// between the compose card and the map screen (to change the location). Owner: Yinlin.
//
// A new HeyPoint: place.tsx starts a fresh draft when it opens from the home map and sets the
// location on Confirm. Editing: useEditHeyPoint fills the draft from the saved HeyPoint.
// Sending, saving, Delete and Cancel clear it.
import { useSyncExternalStore } from "react";

import type { PickedImage } from "../lib/pickImage";
import type { Friend } from "./useFriends";

export type ComposeDraft = {
  /** The HeyPoint being edited, or null for a new one. */
  editId: string | null;
  lat: number | null;
  lng: number | null;
  /** What's typed in the Send To tab. */
  query: string;
  recipient: Friend | null;
  /** A newly picked photo. When editing, null keeps the current one. */
  image: PickedImage | null;
  text: string;
};

const EMPTY: ComposeDraft = {
  editId: null,
  lat: null,
  lng: null,
  query: "",
  recipient: null,
  image: null,
  text: "",
};

let draft = EMPTY;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const getDraft = () => draft;

/** Starts over, optionally with some fields already set (e.g. a HeyPoint being edited). */
export function resetDraft(start: Partial<ComposeDraft> = {}) {
  draft = { ...EMPTY, ...start };
  listeners.forEach((l) => l());
}

export function updateDraft(change: Partial<ComposeDraft>) {
  draft = { ...draft, ...change };
  listeners.forEach((l) => l());
}

/** The current draft; re-renders when it changes. */
export function useComposeDraft(): ComposeDraft {
  return useSyncExternalStore(subscribe, getDraft);
}
