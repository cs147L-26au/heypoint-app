// Placeholder: inventory detail (Figma 163:1907). Built in Stage 4 part 3.
import { Text, View } from "react-native";

import { colors, textStyles } from "../../theme";

export default function InventoryDetailScreen() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.cyan }}>
      <Text style={textStyles.heading}>Inventory item</Text>
    </View>
  );
}
