// Who's signed in. Wrap the app in SessionProvider (src/app/_layout.tsx); read it with useSession().
// Replaces CURRENT_USER from the old src/lib/testUsers.ts.
import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import * as auth from "../lib/api/auth";
import type { Profile } from "../types/heypoint";

export type SessionState = {
  session: Session | null;
  /** The signed-in user's id, or null when signed out. */
  userId: string | null;
  /** null while loading, when signed out, or if it couldn't be loaded. */
  profile: Profile | null;
  /** True until we know whether someone is signed in, and while their profile first loads. */
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Saves changes to my profile and updates `profile`. Throws a readable error. */
  updateProfile: (changes: auth.ProfileChanges) => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [checkedSession, setCheckedSession] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileFor, setProfileFor] = useState<string | null>(null);
  const userId = session?.user.id ?? null;

  // The saved session first, then every change. Supabase warns against awaiting other Supabase
  // calls inside onAuthStateChange, so the profile loads in its own effect below.
  useEffect(() => {
    let active = true;
    auth
      .getSession()
      .then((s) => active && setSession(s))
      .catch((e) => console.warn(e instanceof Error ? e.message : e))
      .finally(() => active && setCheckedSession(true));
    const unsubscribe = auth.onSessionChange((s) => setSession(s));
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const loadProfile = useCallback(async (id: string) => {
    try {
      setProfile(await auth.getProfile(id));
    } catch (e) {
      console.warn(e instanceof Error ? e.message : e);
      setProfile(null);
    } finally {
      setProfileFor(id);
    }
  }, []);

  useEffect(() => {
    setProfile(null);
    setProfileFor(null);
    if (userId) loadProfile(userId);
  }, [userId, loadProfile]);

  const value = useMemo<SessionState>(
    () => ({
      session,
      userId,
      profile,
      loading: !checkedSession || (userId !== null && profileFor !== userId),
      signIn: auth.signIn,
      signUp: auth.signUp,
      signOut: auth.signOut,
      updateProfile: async (changes) => {
        if (!userId) throw new Error("Sign in first.");
        setProfile(await auth.updateProfile(userId, changes));
      },
      refreshProfile: async () => {
        if (userId) await loadProfile(userId);
      },
    }),
    [session, userId, profile, checkedSession, profileFor, loadProfile],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider (src/app/_layout.tsx)");
  return value;
}
