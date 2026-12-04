// Which HeyPoints have a reply from the other person that I haven't opened (007_reply_unread.sql).
import type { HeyPoint } from "../types/heypoint";

type Row = Pick<
  HeyPoint,
  "sender_id" | "last_reply_at" | "last_reply_by" | "sender_replies_read_at" | "recipient_replies_read_at"
>;

/** When I last opened this thread: my side's read time (I'm the sender or the recipient). */
const readAt = (h: Row, me: string) =>
  h.sender_id === me ? h.sender_replies_read_at : h.recipient_replies_read_at;

/** True while the newest reply is from the other person and came after I last opened the thread.
 *  My own replies never count. */
export function hasUnreadReplies(h: Row, me: string | null): boolean {
  if (!me || !h.last_reply_at || !h.last_reply_by || h.last_reply_by === me) return false;
  const read = readAt(h, me);
  return !read || Date.parse(h.last_reply_at) > Date.parse(read);
}

/** The row as it looks once I've opened the thread. Uses the later of now and the newest reply,
 *  so a slow phone clock can't leave the bubble on. The server's real time replaces it on the next update. */
export function markedRead<T extends HeyPoint>(h: T, me: string): T {
  const at = new Date(Math.max(Date.now(), Date.parse(h.last_reply_at ?? "") || 0)).toISOString();
  return h.sender_id === me ? { ...h, sender_replies_read_at: at } : { ...h, recipient_replies_read_at: at };
}
