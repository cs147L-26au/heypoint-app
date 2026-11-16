import { Text, View } from "react-native";

import { colors, textStyles } from "../theme";

export default function HomeScreen() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.white,
      }}
    >
      <Text style={textStyles.heading}>Start building your app!</Text>
    </View>
  );
}
