import { useEffect, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { useAccountSettings } from "../hooks/useAccountSettings";
import { showToast } from "../lib/toast";
import { colors, radius, spacing, textStyles } from "../theme";
import { ActionButton } from "./ActionButton";

// Figma: the top of the friends screen: username, email, password and Save Changes.
// Email is read-only: changing it needs a confirmation email, which test accounts can't get.
export function ProfileFields() {
  const { username, email, save, saving, error } = useAccountSettings();
  const [name, setName] = useState(username);
  const [password, setPassword] = useState("");

  // Show the saved username once the profile loads, or after it changes elsewhere.
  useEffect(() => setName(username), [username]);

  const changed = (name.trim() !== "" && name.trim().toLowerCase() !== username) || password !== "";

  const handleSave = async () => {
    if (await save({ username: name, password: password || undefined })) {
      setPassword("");
      showToast("Changes saved");
    }
  };

  return (
    <View style={styles.fields}>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="USER NAME"
        placeholderTextColor={colors.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel="Username"
        style={[textStyles.heading, styles.box, styles.username]}
      />

      <Text style={textStyles.label}>Email</Text>
      {/* Greyed out: it can't be edited here. */}
      <Text
        style={[textStyles.button, styles.box, styles.small, styles.readOnly]}
        numberOfLines={1}
        accessibilityLabel={`Email, ${email}, can't be changed`}
        accessibilityState={{ disabled: true }}
      >
        {email}
      </Text>

      <Text style={textStyles.label}>New Password</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        textContentType="newPassword"
        accessibilityLabel="New password"
        style={[textStyles.button, styles.box, styles.small]}
      />

      {error ? <Text style={[textStyles.message, styles.error]}>{error}</Text> : null}

      <View style={styles.saveRow}>
        <ActionButton
          label="Save Changes"
          variant="collect"
          onPress={handleSave}
          disabled={!changed}
          loading={saving}
          width={150}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.xs },
  box: {
    borderRadius: radius.sm,
    backgroundColor: colors.white,
    textAlign: "center",
    paddingHorizontal: spacing.lg,
  },
  username: { paddingVertical: spacing.md, marginBottom: spacing.sm },
  small: { paddingVertical: spacing.sm, marginBottom: spacing.xs, overflow: "hidden" },
  readOnly: { backgroundColor: colors.placeholder, opacity: 0.7 },
  error: {
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.pink,
    backgroundColor: colors.white,
  },
  saveRow: { alignItems: "flex-end" },
});
