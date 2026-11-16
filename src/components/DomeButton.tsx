import { Pressable, StyleSheet, View } from "react-native";

import DomeAdd from "../../assets/svg/dome-add.svg";
import DomeConfirm from "../../assets/svg/dome-confirm.svg";

export type DomeVariant = "add" | "confirm";

type Props = {
  variant: DomeVariant;
  onPress: () => void;
};

// Figma: bottom dome on the home map (129:9954, add) and place-pin screen (129:9977, confirm).
// 225 px wide, centered, flat against the bottom of the screen. Render it as the last child
// of a full-screen container; it positions itself.
const WIDTH = 225;
const HEIGHT = Math.round((WIDTH * 657) / 853); // the SVGs are 853 x 657

const art = { add: DomeAdd, confirm: DomeConfirm };
const labels = { add: "Add HeyPoint", confirm: "Confirm HeyPoint" };

export function DomeButton({ variant, onPress }: Props) {
  const Art = art[variant];
  return (
    <View style={styles.anchor} pointerEvents="box-none">
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={labels[variant]}
        style={({ pressed }) => [styles.dome, pressed && styles.pressed]}
      >
        <Art width={WIDTH} height={HEIGHT} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center" },
  dome: { width: WIDTH, height: HEIGHT },
  pressed: { opacity: 0.85, transform: [{ translateY: 4 }] },
});
