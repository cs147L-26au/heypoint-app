// Placeholder: the compose card (Figma 163:1900-163:1903). Owner: Yinlin.
// Presented as a transparent modal over the map (see src/app/_layout.tsx).
// For now it only shows the pin coordinates passed from create/place (B1).
import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

import { colors, textStyles } from "../../theme";

export default function ComposeScreen() {
  const params = useLocalSearchParams<{ lat?: string; lng?: string }>();
  const lat = Number(params.lat);
  const lng = Number(params.lng);
  const hasPin = Number.isFinite(lat) && Number.isFinite(lng);

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.white }}>
      <Text style={textStyles.heading}>Compose HeyPoint</Text>
      <Text style={textStyles.message}>
        {hasPin ? `Pin at ${lat.toFixed(5)}, ${lng.toFixed(5)}` : "No pin location"}
      </Text>
    </View>
  );
}
