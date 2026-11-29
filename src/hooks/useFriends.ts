// The people the signed-in user can send a HeyPoint to: their accepted friends.
import type { Profile } from "../types/heypoint";
import { useFriendships } from "./useFriendships";

export type Friend = Pick<Profile, "id" | "display_name">;

export type UseFriendsResult = {
  friends: Friend[];
  /** True until the friends list first loads, so compose doesn't flash "Add a friend first". */
  loading: boolean;
};

export function useFriends(): UseFriendsResult {
  const { friends, loading } = useFriendships();
  // display_name is set to the username on profile setup; fall back to the username anyway.
  return {
    friends: friends.map((p) => ({ id: p.id, display_name: p.display_name || p.username || "" })),
    loading,
  };
}

/** Friends whose name contains the typed text, ignoring case; names starting with it come first. */
export function matchFriends(friends: Friend[], query: string): Friend[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits = friends.filter((f) => f.display_name.toLowerCase().includes(q));
  const starts = (f: Friend) => (f.display_name.toLowerCase().startsWith(q) ? 0 : 1);
  return hits.sort((a, b) => starts(a) - starts(b));
}
