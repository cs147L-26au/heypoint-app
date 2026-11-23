// The people the signed-in user can send a HeyPoint to.
import { useEffect, useState } from "react";

import { useSession } from "../context/SessionContext";
import { fetchOtherProfiles } from "../lib/api/profiles";
import type { Profile } from "../types/heypoint";

export type Friend = Pick<Profile, "id" | "display_name">;

export type UseFriendsResult = {
  friends: Friend[];
};

/**
 * For now: everyone else who has picked a username, since friendships don't exist yet.
 * TODO(Sprint 2, friend flow): load accepted friends with fetchFriends(userId)
 * from lib/api, keeping this return shape so the compose screen doesn't change.
 */
export function useFriends(): UseFriendsResult {
  const { userId } = useSession();
  const [friends, setFriends] = useState<Friend[]>([]);

  useEffect(() => {
    if (!userId) return setFriends([]);
    let active = true;
    fetchOtherProfiles(userId)
      .then((people) => active && setFriends(people))
      .catch((e) => console.warn(e instanceof Error ? e.message : e));
    return () => {
      active = false;
    };
  }, [userId]);

  return { friends };
}

/** Friends whose name contains the typed text, ignoring case; names starting with it come first. */
export function matchFriends(friends: Friend[], query: string): Friend[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits = friends.filter((f) => f.display_name.toLowerCase().includes(q));
  const starts = (f: Friend) => (f.display_name.toLowerCase().startsWith(q) ? 0 : 1);
  return hits.sort((a, b) => starts(a) - starts(b));
}
