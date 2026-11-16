// Placeholder: the compose card (Figma 163:1900-163:1903). Owner: Yinlin.
// Presented as a transparent modal over the map (see src/app/_layout.tsx).
import { Text, View } from "react-native";

import { colors, textStyles } from "../../theme";

export default function ComposeScreen() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.white }}>
      <Text style={textStyles.heading}>Compose HeyPoint</Text>
    </View>
  );
}
