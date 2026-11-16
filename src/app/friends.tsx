// Placeholder: friends list. Owner: Yinlin.
import { Text, View } from "react-native";

import { colors, textStyles } from "../theme";

export default function FriendsScreen() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.white }}>
      <Text style={textStyles.heading}>Friends</Text>
    </View>
  );
}
