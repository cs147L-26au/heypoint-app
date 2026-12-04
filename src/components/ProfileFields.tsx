import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { useAccountSettings } from "../hooks/useAccountSettings";
import { showToast } from "../lib/toast";
import { colors, radius, spacing, textStyles } from "../theme";
import { ActionButton } from "./ActionButton";
import { FriendAvatar } from "./FriendRow";

// Figma: the top of the friends screen: my avatar and username, email, password, Edit Profile.
// Read-only until Edit Profile is tapped; then the username and password can change, and the
// button becomes Save Changes. Saving (or Cancel) leaves edit mode.
// Email is never editable: changing it needs a confirmation email, which test accounts can't get.
type Props = {
  /** Sign Out sits on the same row as Edit Profile, on the left (hidden while editing). The screen asks "are you sure?". */
  onSignOut?: () => void;
};

export function ProfileFields({ onSignOut }: Props) {
  const { username, email, avatarUrl, save, saving, error, clearError } = useAccountSettings();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(username);
  const [password, setPassword] = useState("");

  const startEditing = () => {
    setName(username);
    setPassword("");
    setEditing(true);
  };

  const stopEditing = () => {
    setPassword("");
    clearError();
    setEditing(false);
  };

  const changed = (name.trim() !== "" && name.trim().toLowerCase() !== username) || password !== "";

  const handleSave = async () => {
    // Nothing changed: just leave edit mode.
    if (!changed) return stopEditing();
    if (await save({ username: name, password: password || undefined })) {
      stopEditing();
      showToast("Changes saved");
    }
  };

  return (
    <View style={styles.fields}>
      <View style={styles.nameRow}>
        <FriendAvatar uri={avatarUrl} />
        {editing ? (
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="USER NAME"
            placeholderTextColor={colors.placeholder}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
            accessibilityLabel="Username"
            style={[textStyles.heading, styles.box, styles.username]}
          />
        ) : (
          <Text style={[textStyles.heading, styles.box, styles.username]} numberOfLines={1}>
            {username || "USER NAME"}
          </Text>
        )}
      </View>

      <Text style={textStyles.label}>Email</Text>
      {/* Greyed out while editing: it's the one field that can't change. */}
      <Text
        style={[textStyles.button, styles.box, styles.small, editing && styles.readOnly]}
        numberOfLines={1}
        accessibilityLabel={`Email, ${email}${editing ? ", can't be changed" : ""}`}
      >
        {email}
      </Text>

      <Text style={textStyles.label}>{editing ? "New Password" : "Password"}</Text>
      {editing ? (
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          textContentType="newPassword"
          accessibilityLabel="New password"
          style={[textStyles.button, styles.box, styles.small]}
        />
      ) : (
        // We never know the real password; dots just show there is one.
        <Text style={[textStyles.button, styles.box, styles.small]} accessibilityLabel="Password, hidden">
          ••••••••••••
        </Text>
      )}

      {error ? <Text style={[textStyles.message, styles.error]}>{error}</Text> : null}

      <View style={styles.buttons}>
        {onSignOut && !editing ? (
          <ActionButton label="Sign Out" variant="cancel" size="sm" onPress={onSignOut} disabled={saving} width={130} />
        ) : null}
        <View style={styles.editButtons}>
          {editing ? (
            <ActionButton label="Cancel" variant="cancel" size="sm" onPress={stopEditing} disabled={saving} />
          ) : null}
          <ActionButton
            label={editing ? "Save Changes" : "Edit Profile"}
            variant="collect"
            size="sm"
            onPress={editing ? handleSave : startEditing}
            loading={saving}
            width={130}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.xs },
  nameRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.sm },
  box: {
    borderRadius: radius.sm,
    backgroundColor: colors.white,
    textAlign: "center",
    paddingHorizontal: spacing.lg,
  },
  // overflow: iOS only rounds a Text's background when it clips.
  username: { flex: 1, paddingVertical: spacing.md, overflow: "hidden" },
  small: { paddingVertical: spacing.sm, marginBottom: spacing.xs, overflow: "hidden" },
  readOnly: { backgroundColor: colors.placeholder, opacity: 0.7 },
  error: {
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.pink,
    backgroundColor: colors.white,
  },
  buttons: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  editButtons: { flexDirection: "row", gap: spacing.sm },
});
