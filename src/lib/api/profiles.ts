// Supabase calls for profiles.
import type { Profile } from "../../types/heypoint";
import { supabase } from "../supabase";

/** Loads the profiles with these IDs (any that don't exist are simply missing). */
export async function fetchProfiles(ids: string[]): Promise<Profile[]> {
  const { data, error } = await supabase.from("profiles").select().in("id", ids);
  if (error) throw new Error(`Couldn't load profiles: ${error.message}`);
  return data as Profile[];
}

/**
 * Everyone who has finished profile setup, except me, by username.
 * Stand-in recipient list until the friends API lands (Yinlin, task 5).
 */
export async function fetchOtherProfiles(myId: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select()
    .neq("id", myId)
    .not("username", "is", null)
    .order("username");
  if (error) throw new Error(`Couldn't load people to send to: ${error.message}`);
  return data as Profile[];
}
