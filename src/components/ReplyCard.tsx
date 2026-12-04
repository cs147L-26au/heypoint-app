import { Pressable, StyleSheet, Text, View } from "react-native";

import NotificationFace from "../../assets/svg/notification-face.svg";
import { timeAgo } from "../lib/dates";
import { colors, radius, spacing, textStyles } from "../theme";
import type { Reply } from "../types/heypoint";

type Props = {
  reply: Reply;
  name: string;
  mine: boolean;
  /** One level in from the top-level replies. */
  nested?: boolean;
  onReply: () => void;
  onDelete: () => void;
};

// Figma: "Reply Card" on the expanded view card (605:7626): smiley, name, age, text, gray Reply.
// Delete (gray, beside Reply, my own replies only) isn't in Figma; agreed in the Sprint 2 plan.
export function ReplyCard({ reply, name, mine, nested = false, onReply, onDelete }: Props) {
  return (
    <View style={[styles.card, nested && styles.nested]}>
      <NotificationFace width={44} height={44} />
      <View style={styles.main}>
        <View style={styles.head}>
          <Text style={[textStyles.label, styles.name]} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.meta}>{timeAgo(reply.created_at)}</Text>
        </View>
        <Text style={textStyles.message}>{reply.text}</Text>
        <View style={styles.actions}>
          <Pressable onPress={onReply} accessibilityRole="button" hitSlop={spacing.sm}>
            <Text style={styles.meta}>Reply</Text>
          </Pressable>
          {mine ? (
            <Pressable onPress={onDelete} accessibilityRole="button" hitSlop={spacing.sm}>
              <Text style={styles.meta}>Delete</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.white,
  },
  nested: { marginLeft: spacing.xxl },
  main: { flex: 1, gap: spacing.xs },
  head: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  name: { flexShrink: 1 },
  meta: { fontSize: 12, color: colors.textMuted },
  actions: { flexDirection: "row", gap: spacing.lg },
});
