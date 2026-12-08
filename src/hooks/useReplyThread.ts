// Everything the reply thread on a HeyPoint needs, called once by the screen: the thread itself,
// whether the replies tab is open, who I'm answering, and sending and deleting. The card's
// "Reply" pill and "Show replies" row and the replies tab (RepliesSheet) share it.
import { useCallback, useEffect, useState } from "react";
import { Alert } from "react-native";

import { useHeyPoints } from "./useHeyPoints";
import { useReplies } from "./useReplies";
import { hasUnreadReplies } from "../lib/unreadReplies";
import type { Reply } from "../types/heypoint";

const showError = (e: unknown) =>
  Alert.alert("Something went wrong", e instanceof Error ? e.message : String(e));

export function useReplyThread(
  heypointId: string | undefined,
  /** Replying opens only after the recipient has collected the HeyPoint. */
  collected: boolean,
  nameFor: (userId: string) => string,
  /** Shown in place of the reply field while replying is still closed. */
  disabledHint?: string,
) {
  const { threads, count, send, remove, userId } = useReplies(heypointId);
  const [open, setOpen] = useState(false);
  const [replyingTo, setReplyingTo] = useState<Reply | null>(null);
  /** True from "open and focus the input" until the input has taken focus. */
  const [focusNext, setFocusNext] = useState(false);

  // Opening the tab reads the thread: the speech bubble on the pin and the inventory tile goes away.
  // While it stays open, a reply that arrives live is read straight away too.
  const { collected: mine, created, markRepliesRead } = useHeyPoints();
  const heypoint = [...mine, ...created].find((h) => h.id === heypointId);
  const unread = heypoint ? hasUnreadReplies(heypoint, userId) : false;
  useEffect(() => {
    if (heypointId && open && unread) {
      markRepliesRead(heypointId).catch((e) => console.warn(e instanceof Error ? e.message : e));
    }
  }, [open, unread, heypointId, markRepliesRead]);

  const openTab = useCallback((focusInput = false) => {
    setOpen(true);
    if (focusInput) setFocusNext(true);
  }, []);

  const closeTab = useCallback(() => {
    setOpen(false);
    setFocusNext(false);
  }, []);

  /** Tap "Reply" under a comment: answer that comment, with the keyboard up. */
  const replyTo = useCallback(
    (r: Reply) => {
      if (!collected) return;
      setReplyingTo(r);
      setFocusNext(true);
    },
    [collected],
  );

  const sendReply = useCallback(
    async (text: string) => {
      try {
        await send(text, replyingTo);
        setReplyingTo(null);
        setOpen(true); // show the reply that was just posted
      } catch (e) {
        showError(e);
        throw e;
      }
    },
    [send, replyingTo],
  );

  const inputFocused = useCallback(() => setFocusNext(false), []);

  const removeReply = useCallback((id: string) => remove(id).catch(showError), [remove]);

  return {
    threads,
    count,
    userId,
    collected,
    disabledHint: collected ? undefined : disabledHint,
    nameFor,
    open,
    openTab,
    closeTab,
    replyingTo: replyingTo ? { reply: replyingTo, name: nameFor(replyingTo.author_id) } : null,
    replyTo,
    cancelReplyingTo: () => setReplyingTo(null),
    focusNext,
    inputFocused,
    sendReply,
    removeReply,
  };
}

export type ReplyThreadState = ReturnType<typeof useReplyThread>;
