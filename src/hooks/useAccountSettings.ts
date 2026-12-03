// Saves changes to my username and password, for the Profile part of the friends screen.
import { useState } from "react";

import { useSession } from "../context/SessionContext";
import { updatePassword } from "../lib/api/auth";

export type AccountChanges = { username?: string; password?: string };

export function useAccountSettings() {
  const { session, profile, updateProfile } = useSession();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Saves whatever changed. Resolves true on success; on failure `error` says why. */
  const save = async ({ username, password }: AccountChanges): Promise<boolean> => {
    setSaving(true);
    setError(null);
    try {
      const name = username?.trim().toLowerCase();
      if (name && name !== profile?.username) {
        await updateProfile({ username: name, display_name: name });
      }
      if (password) {
        if (password.length < 6) throw new Error("Passwords need at least 6 characters.");
        await updatePassword(password);
      }
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    username: profile?.username ?? "",
    email: session?.user.email ?? "",
    /** My photo; null shows the pink smiley (FriendAvatar), same as for my friends. */
    avatarUrl: profile?.avatar_url ?? null,
    save,
    saving,
    error,
    clearError: () => setError(null),
  };
}
