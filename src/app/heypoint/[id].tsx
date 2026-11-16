// Placeholder: the view card (Figma 156:1903). Built in Stage 4 part 4.
import { Text, View } from "react-native";

import { colors, textStyles } from "../../theme";

export default function HeyPointScreen() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.cyan }}>
      <Text style={textStyles.heading}>HeyPoint</Text>
    </View>
  );
}
