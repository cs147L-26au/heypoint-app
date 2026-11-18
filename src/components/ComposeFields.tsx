import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { colors, fontSize, radius, spacing, textStyles } from "../theme";

// The Add Image and Add Text boxes on the compose card (163:1900, filled: 163:1902, 163:1903).

export const MAX_TEXT_LENGTH = 280;

type ImageBoxProps = {
  uri: string | null;
  onPress: () => void;
};

/** Shows "Add Image" until a photo is picked, then the photo. Tap again to replace it. */
export function ComposeImageBox({ uri, onPress }: ImageBoxProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={uri ? "Change image" : "Add image"}
      style={({ pressed }) => [styles.box, styles.imageBox, pressed && styles.pressed]}
    >
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <View style={styles.empty}>
          <MaterialIcons name="add-photo-alternate" size={28} color={colors.ink} />
          <Text style={textStyles.label}>Add Image</Text>
        </View>
      )}
    </Pressable>
  );
}

type TextBoxProps = {
  value: string;
  onChangeText: (text: string) => void;
};

/** A white message box; the typed text is the filled state. */
export function ComposeTextBox({ value, onChangeText }: TextBoxProps) {
  return (
    <View style={[styles.box, styles.textBox]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Add Text"
        placeholderTextColor={colors.ink}
        maxLength={MAX_TEXT_LENGTH}
        multiline
        textAlignVertical="top"
        accessibilityLabel="Message"
        style={[textStyles.message, styles.input, !value && styles.placeholder]}
      />
      <Text style={styles.count}>
        {value.length}/{MAX_TEXT_LENGTH}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.sm, backgroundColor: colors.white, overflow: "hidden" },
  imageBox: { height: 120, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", gap: spacing.xs },
  textBox: { minHeight: 119, padding: spacing.md },
  input: { flex: 1, minHeight: 80, padding: 0 },
  // The placeholder uses the label font, like "Add Image"; typed text uses the message font.
  placeholder: { ...textStyles.label },
  count: { alignSelf: "flex-end", fontSize: fontSize.sm, color: colors.ink, opacity: 0.5 },
  pressed: { opacity: 0.7 },
});
