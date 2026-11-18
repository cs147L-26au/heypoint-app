// The people the current user can send a HeyPoint to.
import { OTHER_USERS } from "../lib/testUsers";
import type { Profile } from "../types/heypoint";

export type Friend = Pick<Profile, "id" | "display_name">;

export type UseFriendsResult = {
  friends: Friend[];
};

/**
 * For now: every test user except me.
 * TODO(Sprint 2, friend flow): load accepted friends with fetchFriends(CURRENT_USER.id)
 * from lib/api, keeping this return shape so the compose screen doesn't change.
 */
export function useFriends(): UseFriendsResult {
  return { friends: OTHER_USERS };
}

/** Friends whose name contains the typed text, ignoring case; names starting with it come first. */
export function matchFriends(friends: Friend[], query: string): Friend[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits = friends.filter((f) => f.display_name.toLowerCase().includes(q));
  const starts = (f: Friend) => (f.display_name.toLowerCase().startsWith(q) ? 0 : 1);
  return hits.sort((a, b) => starts(a) - starts(b));
}
