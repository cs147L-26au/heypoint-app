// All Supabase calls for the reply thread on a HeyPoint (supabase/migrations/006_replies.sql).
// Hooks call these; screens never do (see CLAUDE.md). Functions throw an Error with a readable message.
import type { Reply } from "../../types/heypoint";
import { supabase } from "../supabase";

function fail(action: string, error: { message: string } | null | undefined): never {
  throw new Error(`Couldn't ${action}: ${error?.message ?? "unknown error"}`);
}

/** Every reply on a HeyPoint, oldest first. */
export async function fetchReplies(heypointId: string): Promise<Reply[]> {
  const { data, error } = await supabase
    .from("heypoint_replies")
    .select()
    .eq("heypoint_id", heypointId)
    .order("created_at", { ascending: true });
  if (error) fail("load replies", error);
  return data as Reply[];
}

export type NewReply = {
  heypointId: string;
  /** The top-level reply being answered, or null for a new top-level reply. */
  parentId: string | null;
  authorId: string;
  text: string;
};

export async function addReply(input: NewReply): Promise<Reply> {
  const text = input.text.trim();
  if (!text) throw new Error("Couldn't send the reply: it's empty");
  const { data, error } = await supabase
    .from("heypoint_replies")
    .insert({
      heypoint_id: input.heypointId,
      parent_id: input.parentId,
      author_id: input.authorId,
      text,
    })
    .select()
    .single();
  if (error) fail("send the reply", error);
  return data as Reply;
}

/** Deletes my reply, and the replies under it. */
export async function deleteReply(id: string): Promise<void> {
  const { error } = await supabase.from("heypoint_replies").delete().eq("id", id);
  if (error) fail("delete the reply", error);
}

/**
 * Calls onInsert with each new reply on this HeyPoint and onDelete with the id of each deleted
 * reply. Realtime can't filter deletes, so onDelete also gets ids from other threads; ignore
 * ids you don't have. Returns a function that stops listening.
 */
export function subscribeToReplies(
  heypointId: string,
  onInsert: (reply: Reply) => void,
  onDelete: (id: string) => void,
): () => void {
  const table = { schema: "public", table: "heypoint_replies" } as const;
  const channel = supabase
    // Unique name, so a quick unsubscribe + resubscribe never reuses a channel being removed.
    .channel(`replies-${heypointId}-${Date.now()}`)
    .on("postgres_changes", { ...table, event: "INSERT", filter: `heypoint_id=eq.${heypointId}` }, (p) =>
      onInsert(p.new as Reply),
    )
    .on("postgres_changes", { ...table, event: "DELETE" }, (p) => {
      const id = (p.old as { id?: string }).id;
      if (id) onDelete(id);
    })
    .subscribe((status, err) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        console.warn(`Reply live updates stopped (${status})`, err?.message ?? "");
      }
    });
  return () => {
    void supabase.removeChannel(channel);
  };
}
