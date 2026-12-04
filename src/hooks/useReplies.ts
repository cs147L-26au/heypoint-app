// The reply thread on one HeyPoint: loads it, keeps it live, and sends and deletes my replies.
import { useCallback, useEffect, useMemo, useState } from "react";

import { useSession } from "../context/SessionContext";
import * as api from "../lib/api/replies";
import type { Reply } from "../types/heypoint";

export type ReplyThread = { reply: Reply; children: Reply[] };

/** Adds a reply unless we already have it (a send and its Realtime echo both arrive). */
const merge = (list: Reply[], r: Reply) => (list.some((x) => x.id === r.id) ? list : [...list, r]);

export function useReplies(heypointId: string | undefined) {
  const { userId } = useSession();
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setReplies([]);
    if (!heypointId) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    // Subscribe first, so a reply that lands during the first load isn't missed.
    const stop = api.subscribeToReplies(
      heypointId,
      (r) => active && setReplies((list) => merge(list, r)),
      // Drop the reply and anything under it (the database deletes those too).
      (id) => active && setReplies((list) => list.filter((r) => r.id !== id && r.parent_id !== id)),
    );
    api
      .fetchReplies(heypointId)
      .then((rows) => active && setReplies((list) => rows.reduce(merge, list)))
      .catch((e) => console.warn(e instanceof Error ? e.message : e))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
      stop();
    };
  }, [heypointId]);

  // Top-level replies in the order they were posted, each with the replies under it.
  const threads = useMemo<ReplyThread[]>(() => {
    const byTime = [...replies].sort((a, b) => a.created_at.localeCompare(b.created_at));
    return byTime
      .filter((r) => !r.parent_id)
      .map((reply) => ({ reply, children: byTime.filter((c) => c.parent_id === reply.id) }));
  }, [replies]);

  /** `replyingTo` may be any reply; a nested one is attached to its top-level reply. Throws on failure. */
  const send = useCallback(
    async (text: string, replyingTo: Reply | null) => {
      if (!heypointId || !userId) throw new Error("Couldn't send the reply: you're signed out");
      const saved = await api.addReply({
        heypointId,
        parentId: replyingTo ? (replyingTo.parent_id ?? replyingTo.id) : null,
        authorId: userId,
        text,
      });
      setReplies((list) => merge(list, saved));
    },
    [heypointId, userId],
  );

  const remove = useCallback(async (id: string) => {
    await api.deleteReply(id);
    setReplies((list) => list.filter((r) => r.id !== id && r.parent_id !== id));
  }, []);

  return { threads, count: replies.length, loading, send, remove, userId };
}
