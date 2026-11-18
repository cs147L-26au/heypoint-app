// A tiny app-wide toast: call showToast("...") from anywhere; <Toast /> in the root layout shows it.
// Lives outside React state so a screen can show a toast and close itself in the same tap.

type Listener = (message: string) => void;

const listeners = new Set<Listener>();

export function showToast(message: string) {
  listeners.forEach((listener) => listener(message));
}

/** Used by <Toast />. Returns an unsubscribe function. */
export function subscribeToToasts(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
