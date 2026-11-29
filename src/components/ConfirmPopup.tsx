import { Modal, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, textStyles } from "../theme";
import { ActionButton } from "./ActionButton";

type Props = {
  visible: boolean;
  /** The question, e.g. "Are you sure you want to remove this friend?" */
  message: string;
  /** The pink button with the trash icon, e.g. "Remove". */
  confirmLabel: string;
  /** The yellow button, e.g. "Don't Remove". */
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Shows a spinner on the confirm button while the action runs. */
  busy?: boolean;
};

const CARD_WIDTH = 300; // same as the compose and view cards
const BUTTON_WIDTH = (CARD_WIDTH - spacing.lg * 3) / 2;

// Figma: "remove this friend?" popup (friends screen). A cyan card with the question in a white
// box, a pink confirm button and a yellow cancel button. Shared, so other "are you sure"
// questions (e.g. trashing a HeyPoint, task 6) can reuse it.
export function ConfirmPopup({ visible, message, confirmLabel, cancelLabel, onConfirm, onCancel, busy }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityViewIsModal>
          <View style={styles.messageBox}>
            <Text style={[textStyles.heading, styles.message]} accessibilityRole="alert">
              {message}
            </Text>
          </View>
          <View style={styles.actions}>
            <ActionButton
              label={confirmLabel}
              variant="delete"
              onPress={onConfirm}
              loading={busy}
              width={BUTTON_WIDTH}
            />
            <ActionButton
              label={cancelLabel}
              variant="collect"
              onPress={onCancel}
              disabled={busy}
              width={BUTTON_WIDTH}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  card: {
    width: CARD_WIDTH,
    padding: spacing.lg,
    gap: spacing.xl,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.cyan,
  },
  messageBox: {
    minHeight: 220,
    padding: spacing.lg,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  message: { textAlign: "center" },
  actions: { flexDirection: "row", justifyContent: "space-between" },
});
