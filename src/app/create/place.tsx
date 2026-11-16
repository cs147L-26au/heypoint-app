// Placeholder: the drag-and-drop pin screen (Figma 129:9977). Owner: Yinlin.
import { Text, View } from "react-native";

import { colors, textStyles } from "../../theme";

export default function PlaceScreen() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.white }}>
      <Text style={textStyles.heading}>Place HeyPoint</Text>
    </View>
  );
}
