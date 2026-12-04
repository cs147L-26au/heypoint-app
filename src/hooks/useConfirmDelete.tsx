// "Are you sure?" before deleting a reply. ConfirmPopup covers the whole screen, so the screen
// renders `popup` as the LAST child of its full-screen container (see Popup) and passes `ask`
// down to the reply section.
import { useState } from "react";

import { ConfirmPopup } from "../components/ConfirmPopup";

export function useConfirmDelete(message = "Delete this reply?") {
  const [pending, setPending] = useState<(() => void) | null>(null);

  /** Opens the popup; `onConfirm` runs only if the user taps Delete. */
  const ask = (onConfirm: () => void) => setPending(() => onConfirm);

  const popup = (
    <ConfirmPopup
      visible={pending !== null}
      message={message}
      onCancel={() => setPending(null)}
      onConfirm={() => {
        const run = pending;
        setPending(null);
        run?.();
      }}
    />
  );
  return { ask, popup };
}
