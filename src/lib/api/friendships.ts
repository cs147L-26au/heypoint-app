// Supabase calls for friends. Hooks call these; screens never do (see CLAUDE.md).
// Every function throws an Error with a readable message when something fails.
//
// One friendships row per request: user_id asked friend_id. It starts "pending"; the person
// who was asked accepts it ("accepted") or declines it (the row is deleted).
import type { Friendship, Profile } from "../../types/heypoint";
import { fetchProfiles } from "./profiles";
import { supabase } from "../supabase";

/** Everyone I'm connected to, split by state. */
export type Friendships = {
  /** Accepted, in either direction, by username. */
  friends: Profile[];
  /** Pending requests other people sent me. */
  requests: Profile[];
  /** Pending requests I sent that they haven't answered. */
  sent: Profile[];
};

const byUsername = (a: Profile, b: Profile) => (a.username ?? "").localeCompare(b.username ?? "");

// The PostgREST filter for the row between me and them, whichever of us asked.
const between = (me: string, them: string) =>
  `and(user_id.eq.${me},friend_id.eq.${them}),and(user_id.eq.${them},friend_id.eq.${me})`;

/** People whose username starts with the text, excluding me, at most 20. */
export async function searchUsers(myId: string, query: string): Promise<Profile[]> {
  // In a LIKE pattern, _ and % are wildcards; usernames can contain _, so escape them.
  const text = query.trim().toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`);
  if (!text) return [];
  const { data, error } = await supabase
    .from("profiles")
    .select()
    .neq("id", myId)
    .ilike("username", `${text}%`)
    .order("username")
    .limit(20);
  if (error) throw new Error(`Couldn't search for people: ${error.message}`);
  return data as Profile[];
}

/** My friends, requests to me and requests I sent, with each person's profile. */
export async function fetchFriendships(myId: string): Promise<Friendships> {
  const { data, error } = await supabase
    .from("friendships")
    .select()
    .or(`user_id.eq.${myId},friend_id.eq.${myId}`);
  if (error) throw new Error(`Couldn't load your friends: ${error.message}`);

  const rows = data as Friendship[];
  const other = (r: Friendship) => (r.user_id === myId ? r.friend_id : r.user_id);
  const profiles = rows.length ? await fetchProfiles([...new Set(rows.map(other))]) : [];
  const byId = new Map(profiles.map((p) => [p.id, p]));
  const pick = (keep: (r: Friendship) => boolean) =>
    rows
      .filter(keep)
      .map((r) => byId.get(other(r)))
      .filter((p): p is Profile => p !== undefined)
      .sort(byUsername);

  return {
    friends: pick((r) => r.status === "accepted"),
    requests: pick((r) => r.status === "pending" && r.friend_id === myId),
    sent: pick((r) => r.status === "pending" && r.user_id === myId),
  };
}

export async function sendFriendRequest(myId: string, friendId: string): Promise<void> {
  const { error } = await supabase.from("friendships").insert({ user_id: myId, friend_id: friendId });
  if (error) {
    // 23505 = unique violation: this request already exists.
    if (error.code === "23505") throw new Error("You already asked them. Wait for them to accept.");
    throw new Error(`Couldn't send the friend request: ${error.message}`);
  }
}

/** Accept turns their request into a friendship; decline deletes it. */
export async function respondToRequest(myId: string, fromUserId: string, accept: boolean): Promise<void> {
  const match = { user_id: fromUserId, friend_id: myId };
  const { error } = accept
    ? await supabase.from("friendships").update({ status: "accepted" }).match(match)
    : await supabase.from("friendships").delete().match(match);
  if (error) throw new Error(`Couldn't ${accept ? "accept" : "decline"} the request: ${error.message}`);
}

/** Unfriends, or cancels a request, whichever of us asked. */
export async function removeFriend(myId: string, friendId: string): Promise<void> {
  const { error } = await supabase.from("friendships").delete().or(between(myId, friendId));
  if (error) throw new Error(`Couldn't remove the friend: ${error.message}`);
}
