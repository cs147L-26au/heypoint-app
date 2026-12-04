import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { useHeyPoints } from "../hooks/useHeyPoints";
import { useReplies } from "../hooks/useReplies";
import { hasUnreadReplies } from "../lib/unreadReplies";
import { colors, spacing, textStyles } from "../theme";
import type { Reply } from "../types/heypoint";
import { ReplyCard } from "./ReplyCard";
import { ReplyInput } from "./ReplyInput";

type Props = {
  heypointId: string;
  /** Replies open only after the recipient has collected the HeyPoint. */
  collected: boolean;
  nameFor: (userId: string) => string;
  /** Opens the screen's delete popup (useConfirmDelete); the callback runs if confirmed. */
  askDelete: (onConfirm: () => void) => void;
};

const showError = (e: unknown) =>
  Alert.alert("Something went wrong", e instanceof Error ? e.message : String(e));

// Figma: Reply pill + "Show replies" toggle (99:4905); expanded thread (605:7626). The thread
// continues down the card, so the screen around it scrolls. Replies to replies sit one level in.
export function RepliesSection({ heypointId, collected, nameFor, askDelete }: Props) {
  const { threads, count, send, remove, userId } = useReplies(heypointId);
  const [open, setOpen] = useState(false);
  const [replyingTo, setReplyingTo] = useState<Reply | null>(null);

  // Opening the thread reads it: the speech bubble on the pin and the inventory tile goes away.
  // While it stays open, a reply that arrives live is read straight away too.
  const { collected: mine, created, markRepliesRead } = useHeyPoints();
  const heypoint = [...mine, ...created].find((h) => h.id === heypointId);
  const unread = heypoint ? hasUnreadReplies(heypoint, userId) : false;
  useEffect(() => {
    if (open && unread) markRepliesRead(heypointId).catch((e) => console.warn(e instanceof Error ? e.message : e));
  }, [open, unread, heypointId, markRepliesRead]);

  const card = (r: Reply, nested: boolean) => (
    <ReplyCard
      key={r.id}
      reply={r}
      name={nameFor(r.author_id)}
      mine={r.author_id === userId}
      nested={nested}
      onReply={() => {
        if (collected) setReplyingTo(r);
      }}
      onDelete={() => askDelete(() => remove(r.id).catch(showError))}
    />
  );

  return (
    <View style={styles.section}>
      <ReplyInput
        enabled={collected}
        replyingTo={replyingTo ? nameFor(replyingTo.author_id) : undefined}
        onCancelReplyingTo={() => setReplyingTo(null)}
        onSend={async (text) => {
          try {
            await send(text, replyingTo);
            setReplyingTo(null);
            setOpen(true); // show the reply that was just posted
          } catch (e) {
            showError(e);
            throw e;
          }
        }}
      />

      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.toggle}
      >
        <MaterialIcons name={open ? "arrow-drop-up" : "arrow-drop-down"} size={28} color={colors.ink} />
        <Text style={textStyles.label}>{open ? "Hide replies" : "Show replies"}</Text>
      </Pressable>

      {open ? (
        count === 0 ? (
          <Text style={[textStyles.label, styles.empty]}>No replies yet</Text>
        ) : (
          threads.map(({ reply, children }) => (
            <View key={reply.id} style={styles.thread}>
              {card(reply, false)}
              {children.map((c) => card(c, true))}
            </View>
          ))
        )
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  toggle: { flexDirection: "row", alignItems: "center", gap: spacing.xs, paddingLeft: spacing.xs },
  thread: { gap: spacing.md },
  empty: { textAlign: "center", paddingVertical: spacing.md },
});
