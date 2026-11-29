// First-time profile: pick a username. Plain for now: task 4b adds the Figma design, an avatar
// and the transparency statement. _layout.tsx shows this screen until the profile has a username.
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActionButton } from "../../components/ActionButton";
import { useSession } from "../../context/SessionContext";
import { colors, radius, spacing, textStyles } from "../../theme";

const USERNAME = /^[a-z0-9_]{3,20}$/; // same rule as the database (002_auth.sql)

export default function ProfileSetupScreen() {
  const { updateProfile, signOut } = useSession();
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = USERNAME.test(username);

  // display_name is what cards show ("From: name"), so it matches the username for now.
  // On success the profile has a username and _layout.tsx moves on to the map.
  const handleSave = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      await updateProfile({ username, display_name: username });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save. Try again.");
      setBusy(false);
    }
  };

  const handleSignOut = () =>
    signOut().catch((e) => setError(e instanceof Error ? e.message : "Couldn't sign out."));

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Text style={textStyles.heading} accessibilityRole="header">
          Pick a username
        </Text>
        <Text style={[textStyles.message, styles.hint]}>
          Friends find you by this name. 3 to 20 lowercase letters, numbers or underscores.
        </Text>

        <TextInput
          value={username}
          // Lowercase as you type, so the rule above is easy to meet.
          onChangeText={(t) => setUsername(t.toLowerCase().replace(/\s/g, ""))}
          placeholder="username"
          placeholderTextColor={colors.placeholder}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={20}
          onSubmitEditing={handleSave}
          returnKeyType="done"
          accessibilityLabel="Username"
          style={[textStyles.message, styles.input]}
        />

        {error ? (
          <View style={styles.error} accessibilityRole="alert">
            <Text style={textStyles.message}>{error}</Text>
          </View>
        ) : null}

        <ActionButton label="Save" variant="collect" onPress={handleSave} disabled={!valid} loading={busy} />

        <Pressable
          onPress={handleSignOut}
          accessibilityRole="button"
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={textStyles.label}>Sign out</Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cyan },
  content: { flex: 1, justifyContent: "center", alignItems: "center", gap: spacing.lg, padding: spacing.xl },
  hint: { textAlign: "center" },
  input: {
    alignSelf: "stretch",
    height: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  error: {
    alignSelf: "stretch",
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.pink,
    backgroundColor: colors.white,
  },
  pressed: { opacity: 0.7 },
});
