import { Text, View } from "react-native";

import InventoryBox from "../../assets/svg/icon-inventory-box.svg";
import { colors, spacing, textStyles } from "../theme";

export default function HomeScreen() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.white,
        gap: spacing.lg,
      }}
    >
      <Text style={textStyles.heading}>Start building your app!</Text>
      <InventoryBox width={48} height={48} />
    </View>
  );
}
