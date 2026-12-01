import { StyleSheet, Text } from "react-native";

import { ActionButton } from "./ActionButton";
import { DistanceBadge } from "./DistanceBadge";
import { Popup } from "./Popup";
import { textStyles } from "../theme";

type Props = {
  visible: boolean;
  /** Live distance to the pin; null while there is no location fix. */
  meters: number | null;
  /** Within range: the OK button becomes Open. */
  inRange: boolean;
  onDismiss: () => void;
  onOpen: () => void;
};

// No Figma frame for this one: built from the Popup template (same card as Delete Confirm).
// Render as the LAST child of a full-screen container (see Popup).
export function TooFarPopup({ visible, meters, inRange, onDismiss, onOpen }: Props) {
  return (
    <Popup
      visible={visible}
      onDismiss={onDismiss}
      actionsAlign="center"
      dismissOnOutsidePress={false}
      actions={
        <ActionButton
          label={inRange ? "Open" : "OK"}
          variant="collect"
          onPress={inRange ? onOpen : onDismiss}
        />
      }
    >
      {meters !== null ? <DistanceBadge meters={meters} label="Selected HeyPoint" /> : null}
      <Text style={styles.message} accessibilityRole="header">
        Get closer to open this HeyPoint
      </Text>
    </Popup>
  );
}

const styles = StyleSheet.create({
  message: { ...textStyles.heading, textAlign: "center" },
});
