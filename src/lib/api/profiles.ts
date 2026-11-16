// Supabase calls for profiles.
import type { Profile } from "../../types/heypoint";
import { supabase } from "../supabase";

/** Loads the profiles with these IDs (any that don't exist are simply missing). */
export async function fetchProfiles(ids: string[]): Promise<Profile[]> {
  const { data, error } = await supabase.from("profiles").select().in("id", ids);
  if (error) throw new Error(`Couldn't load profiles: ${error.message}`);
  return data as Profile[];
}
