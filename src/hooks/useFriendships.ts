// My friends and friend requests, with the actions the friends screen needs. Owner: Yinlin.
import { useCallback, useEffect, useState } from "react";

import { useSession } from "../context/SessionContext";
import * as api from "../lib/api/friendships";
import type { Profile } from "../types/heypoint";

export type UseFriendshipsResult = api.Friendships & {
  /** True until the first load finishes. */
  loading: boolean;
  /** The last load or action that failed, as a readable message. */
  error: string | null;
  refresh: () => Promise<void>;
  search: (query: string) => Promise<Profile[]>;
  /** Asks them; if they already asked me, accepts theirs instead. */
  sendRequest: (friendId: string) => Promise<void>;
  respond: (fromUserId: string, accept: boolean) => Promise<void>;
  remove: (friendId: string) => Promise<void>;
};

const EMPTY: api.Friendships = { friends: [], requests: [], sent: [] };

export function useFriendships(): UseFriendshipsResult {
  const { userId } = useSession();
  const [lists, setLists] = useState<api.Friendships>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) return setLists(EMPTY);
    try {
      setLists(await api.fetchFriendships(userId));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    setLists(EMPTY);
    setLoading(true);
    refresh();
  }, [refresh]);

  // Runs an action, then reloads the lists. Errors show in `error` and are thrown again.
  const run = useCallback(
    async (action: (me: string) => Promise<void>) => {
      if (!userId) throw new Error("Sign in first.");
      try {
        await action(userId);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        throw e;
      } finally {
        await refresh();
      }
    },
    [userId, refresh],
  );

  const search = useCallback(
    (query: string) => (userId ? api.searchUsers(userId, query) : Promise.resolve([])),
    [userId],
  );

  return {
    ...lists,
    loading,
    error,
    refresh,
    search,
    sendRequest: (friendId) =>
      run((me) =>
        lists.requests.some((p) => p.id === friendId)
          ? api.respondToRequest(me, friendId, true)
          : api.sendFriendRequest(me, friendId),
      ),
    respond: (fromUserId, accept) => run((me) => api.respondToRequest(me, fromUserId, accept)),
    remove: (friendId) => run((me) => api.removeFriend(me, friendId)),
  };
}
