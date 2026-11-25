// Supabase Realtime for HeyPoints: tells the app the moment a row I'm part of changes.
// Realtime is turned on for public.heypoints in supabase/migrations/002_auth.sql, and the
// read policy there means each phone only receives rows it may see.
import type { HeyPoint } from "../../types/heypoint";
import { supabase } from "../supabase";

/**
 * Calls onRow with the new version of every HeyPoint sent to me (new or changed) and every
 * HeyPoint I sent that changes (collected, hidden, edited). Returns a function that stops it.
 */
export function subscribeToHeyPoints(userId: string, onRow: (row: HeyPoint) => void): () => void {
  const table = { schema: "public", table: "heypoints" } as const;
  const channel = supabase
    // Unique name, so a quick unsubscribe + resubscribe never reuses a channel being removed.
    .channel(`heypoints-${userId}-${Date.now()}`)
    .on("postgres_changes", { ...table, event: "INSERT", filter: `recipient_id=eq.${userId}` }, (p) =>
      onRow(p.new as HeyPoint),
    )
    .on("postgres_changes", { ...table, event: "UPDATE", filter: `recipient_id=eq.${userId}` }, (p) =>
      onRow(p.new as HeyPoint),
    )
    .on("postgres_changes", { ...table, event: "UPDATE", filter: `sender_id=eq.${userId}` }, (p) =>
      onRow(p.new as HeyPoint),
    )
    .subscribe((status, err) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        console.warn(`HeyPoints live updates stopped (${status})`, err?.message ?? "");
      }
    });
  return () => {
    void supabase.removeChannel(channel);
  };
}
