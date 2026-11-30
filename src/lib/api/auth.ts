// Supabase Auth and the signed-in user's profile. SessionContext calls these; screens never do.
// Every function throws an Error with a readable message when something fails.
import type { Session } from "@supabase/supabase-js";

import type { Profile } from "../../types/heypoint";
import { supabase } from "../supabase";

export type ProfileChanges = Partial<Pick<Profile, "username" | "display_name" | "avatar_url">>;

/** The session saved on this phone, or null if nobody is signed in. */
export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error(`Couldn't check who's signed in: ${error.message}`);
  return data.session;
}

/** Calls back on every sign-in, sign-out and token refresh. Returns an unsubscribe function. */
export function onSessionChange(callback: (session: Session | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error(`Couldn't sign in: ${error.message}`);
}

/** Creates the account and signs in. The database trigger makes an empty profile row. */
export async function signUp(email: string, password: string): Promise<void> {
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
  if (error) throw new Error(`Couldn't sign up: ${error.message}`);
  // With "Confirm email" on in Supabase, sign-up returns no session until the email is confirmed.
  if (!data.session) throw new Error("Account created. Confirm your email, then sign in.");
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Couldn't sign out: ${error.message}`);
}

/** Changes the signed-in user's password (6+ characters). */
export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(`Couldn't change your password: ${error.message}`);
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from("profiles").select().eq("id", userId).maybeSingle();
  if (error) throw new Error(`Couldn't load your profile: ${error.message}`);
  return data as Profile | null;
}

export async function updateProfile(userId: string, changes: ProfileChanges): Promise<Profile> {
  const { data, error } = await supabase.from("profiles").update(changes).eq("id", userId).select().single();
  if (error) {
    // Postgres error codes: 23505 = unique violation, 23514 = check constraint.
    if (error.code === "23505") throw new Error("That username is taken. Try another.");
    if (error.code === "23514") throw new Error("Usernames are 3-20 lowercase letters, numbers or underscores.");
    throw new Error(`Couldn't save your profile: ${error.message}`);
  }
  return data as Profile;
}
