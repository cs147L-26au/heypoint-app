import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { colors, radius, spacing, textStyles } from "../theme";

type Props = {
  /** False until the HeyPoint is collected: the pill is dimmed and ignores taps. */
  enabled: boolean;
  /** Placeholder while disabled; defaults to "Collect it first". */
  disabledHint?: string;
  /** Name of the person being answered, shown above the pill with an X to cancel. */
  replyingTo?: string;
  onCancelReplyingTo?: () => void;
  /** Resolves when saved (the pill clears); rejects to keep the text so it can be retried. */
  onSend: (text: string) => Promise<void>;
  /** True when the field should take focus (and bring up the keyboard); call onFocused after. */
  focusNext?: boolean;
  onFocused?: () => void;
};

// Figma: "Reply:" pill on the view card (99:4905, 605:7626), with a send arrow on the right.
export function ReplyInput({ enabled, disabledHint, replyingTo, onCancelReplyingTo, onSend, focusNext, onFocused }: Props) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const canSend = enabled && !sending && text.trim().length > 0;
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  // A moment's delay, so the field exists and the tab has started to slide up.
  useEffect(() => {
    if (!focusNext) return;
    const t = setTimeout(() => {
      input.current?.focus();
      onFocused?.();
    }, 80);
    return () => clearTimeout(t);
  }, [focusNext, onFocused]);

  const send = async () => {
    if (!canSend) return;
    setSending(true);
    try {
      await onSend(text);
      setText("");
    } catch {
      // The screen shows the error; keep the text.
    } finally {
      setSending(false);
    }
  };

  return (
    <View>
      {replyingTo ? (
        <Pressable
          onPress={onCancelReplyingTo}
          accessibilityRole="button"
          accessibilityLabel="Cancel replying"
          style={styles.replyingTo}
        >
          <Text style={textStyles.label} numberOfLines={1}>
            Replying to {replyingTo}
          </Text>
          <MaterialIcons name="close" size={14} color={colors.ink} />
        </Pressable>
      ) : null}
      <View
        style={[styles.pill, !enabled && styles.disabled]}
        accessibilityState={{ disabled: !enabled }}
      >
        <Text style={textStyles.label}>Reply:</Text>
        <TextInput
          ref={input}
          value={text}
          onChangeText={setText}
          editable={enabled && !sending}
          onSubmitEditing={send}
          maxLength={500}
          placeholder={enabled ? "" : (disabledHint ?? "Collect it first")}
          placeholderTextColor={colors.textMuted}
          returnKeyType="send"
          style={styles.input}
        />
        <Pressable
          onPress={send}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel="Send reply"
          accessibilityState={{ disabled: !canSend }}
          hitSlop={spacing.sm}
          style={({ pressed }) => [styles.send, !canSend && styles.sendOff, pressed && styles.pressed]}
        >
          <MaterialIcons name="arrow-forward" size={18} color={colors.ink} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  disabled: { opacity: 0.5 },
  input: { flex: 1, paddingVertical: spacing.sm, fontSize: textStyles.message.fontSize, color: colors.ink },
  send: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.full,
    backgroundColor: colors.yellow,
  },
  sendOff: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
  replyingTo: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingLeft: spacing.md,
    paddingBottom: spacing.xs,
  },
});
