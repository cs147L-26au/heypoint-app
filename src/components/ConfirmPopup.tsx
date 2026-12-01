import { StyleSheet, Text } from "react-native";

import { ActionButton } from "./ActionButton";
import { Popup } from "./Popup";
import { textStyles } from "../theme";

type Props = {
  visible: boolean;
  /** The destructive action, e.g. delete the HeyPoint. */
  onConfirm: () => void;
  /** Called by "Don't Delete", a tap outside the card, or Android's back button. */
  onCancel: () => void;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

// Figma: "Delete Confirm" component (296:6245). Used before trashing on the view card (156:1903)
// and the inventory detail (163:1907). Layout lives in Popup; render as the LAST child of a
// full-screen container (see Popup).
export function ConfirmPopup({
  visible,
  onConfirm,
  onCancel,
  message = "Are you sure you want to delete this Heypoint?",
  confirmLabel = "Delete",
  cancelLabel = "Don’t Delete",
}: Props) {
  return (
    <Popup
      visible={visible}
      onDismiss={onCancel}
      actions={
        <>
          <ActionButton label={confirmLabel} variant="delete" onPress={onConfirm} />
          <ActionButton label={cancelLabel} variant="collect" onPress={onCancel} />
        </>
      }
    >
      <Text style={styles.message} accessibilityRole="header">
        {message}
      </Text>
    </Popup>
  );
}

const styles = StyleSheet.create({
  message: { ...textStyles.heading, textAlign: "center" },
});
