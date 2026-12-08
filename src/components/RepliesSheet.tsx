import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { ReplyThreadState } from "../hooks/useReplyThread";
import { colors, radius, spacing, textStyles } from "../theme";
import type { Reply } from "../types/heypoint";
import { ReplyCard } from "./ReplyCard";
import { ReplyInput } from "./ReplyInput";

type Props = {
  thread: ReplyThreadState;
  /** Opens the screen's delete popup (useConfirmDelete); the callback runs if confirmed. */
  askDelete: (onConfirm: () => void) => void;
};

const HEIGHT_RATIO = 0.6; // of the screen
const CLOSE_AT = 0.25; // dragged down this far (of the tab's height) and let go: it closes
const FLICK = 0.8; // or let go going down at least this fast (px per ms)
const SLIDE_MS = 220;

// The replies tab: slides up from the bottom when "Show replies" or the Reply pill is tapped, and
// holds the Reply field and the scrollable thread, so the card behind it stays still. Swipe the
// handle or header down, tap outside it, or press Android back to close it (Figma 605:7626 for the
// look). Drawn inside the screen, not in a native Modal, like Popup: render it as the LAST child of
// the full-screen container, after the card and before the delete popups, so the popups cover it.
export function RepliesSheet({ thread, askDelete }: Props) {
  const { open, closeTab } = thread;
  const { height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const height = Math.round(screenHeight * HEIGHT_RATIO);
  const y = useRef(new Animated.Value(height)).current; // 0 = fully up, height = off the bottom
  /** Stays true while the tab slides away, so the slide-out can be seen. */
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      Animated.timing(y, { toValue: 0, duration: SLIDE_MS, useNativeDriver: true }).start();
      return;
    }
    Keyboard.dismiss();
    Animated.timing(y, { toValue: height, duration: SLIDE_MS, useNativeDriver: true }).start(({ finished }) => {
      if (finished) setMounted(false);
    });
  }, [open, height, y]);

  // Android back closes the tab instead of leaving the card. (A delete popup, added later, wins.)
  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      closeTab();
      return true;
    });
    return () => sub.remove();
  }, [open, closeTab]);

  // Dragging the handle or header down moves the tab with the finger; letting go far enough or fast
  // enough closes it, otherwise it springs back. The list below is a normal ScrollView.
  const closeRef = useRef(closeTab);
  closeRef.current = closeTab;
  const drag = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 4,
        onPanResponderMove: (_, g) => y.setValue(Math.max(0, g.dy)),
        onPanResponderRelease: (_, g) => {
          if (g.dy > height * CLOSE_AT || g.vy > FLICK) closeRef.current();
          else Animated.spring(y, { toValue: 0, useNativeDriver: true }).start();
        },
        onPanResponderTerminate: () => Animated.spring(y, { toValue: 0, useNativeDriver: true }).start(),
      }),
    [y, height],
  );

  if (!mounted) return null;

  const card = (r: Reply, nested: boolean) => (
    <ReplyCard
      key={r.id}
      reply={r}
      name={thread.nameFor(r.author_id)}
      mine={r.author_id === thread.userId}
      nested={nested}
      onReply={() => thread.replyTo(r)}
      onDelete={() => askDelete(() => void thread.removeReply(r.id))}
    />
  );

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      {/* Transparent backdrop: a tap outside the tab closes it. */}
      <Pressable style={StyleSheet.absoluteFill} onPress={closeTab} accessibilityLabel="Close replies" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.bottom}
        pointerEvents="box-none"
      >
        <Animated.View style={[styles.sheet, { height, transform: [{ translateY: y }] }]}>
          <View {...drag.panHandlers} style={styles.header} accessibilityLabel="Drag down to close replies">
            <View style={styles.handle} />
          </View>

          <View style={styles.input}>
            <ReplyInput
              enabled={thread.collected}
              disabledHint={thread.disabledHint}
              replyingTo={thread.replyingTo?.name}
              onCancelReplyingTo={thread.cancelReplyingTo}
              onSend={thread.sendReply}
              focusNext={thread.focusNext}
              onFocused={thread.inputFocused}
            />
          </View>

          <ScrollView
            contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xl }]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {thread.count === 0 ? (
              <Text style={[textStyles.label, styles.empty]}>No replies yet</Text>
            ) : (
              thread.threads.map(({ reply, children }) => (
                <View key={reply.id} style={styles.thread}>
                  {card(reply, false)}
                  {children.map((c) => card(c, true))}
                </View>
              ))
            )}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  bottom: { ...StyleSheet.absoluteFill, justifyContent: "flex-end" },
  sheet: {
    maxHeight: "100%",
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: 0,
    borderColor: colors.ink,
    backgroundColor: colors.cyan,
    overflow: "hidden",
  },
  // A tall touch area for the swipe, with the grab handle in it.
  header: { height: 36, alignItems: "center", justifyContent: "center" },
  handle: { width: 44, height: 5, borderRadius: radius.full, backgroundColor: colors.ink, opacity: 0.35 },
  input: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  list: { paddingHorizontal: spacing.lg, gap: spacing.md },
  thread: { gap: spacing.md },
  empty: { textAlign: "center", paddingVertical: spacing.md },
});
