// Sign in or sign up with email and password. Plain for now: it gets its Figma design in task 4b.
// _layout.tsx shows this screen whenever nobody is signed in.
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActionButton } from "../components/ActionButton";
import { useSession } from "../context/SessionContext";
import { colors, radius, spacing, textStyles } from "../theme";

type Mode = "signIn" | "signUp";

export default function LoginScreen() {
  const { signIn, signUp } = useSession();
  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = email.trim().length > 0 && password.length >= 6 && !busy;

  // On success there's nothing to do here: the session changes and _layout.tsx moves on.
  const handleSubmit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      await (mode === "signIn" ? signIn(email, password) : signUp(email, password));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  };

  const switchMode = () => {
    setMode((m) => (m === "signIn" ? "signUp" : "signIn"));
    setError(null);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Text style={textStyles.heading} accessibilityRole="header">
          HeyPoint
        </Text>
        <Text style={textStyles.label}>{mode === "signIn" ? "Sign in" : "Create an account"}</Text>

        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={colors.placeholder}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          accessibilityLabel="Email"
          style={[textStyles.message, styles.input]}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password (6+ characters)"
          placeholderTextColor={colors.placeholder}
          secureTextEntry
          textContentType={mode === "signIn" ? "password" : "newPassword"}
          onSubmitEditing={handleSubmit}
          returnKeyType="go"
          accessibilityLabel="Password"
          style={[textStyles.message, styles.input]}
        />

        {error ? (
          <View style={styles.error} accessibilityRole="alert">
            <Text style={textStyles.message}>{error}</Text>
          </View>
        ) : null}

        <ActionButton
          label={mode === "signIn" ? "Sign in" : "Sign up"}
          variant="collect"
          onPress={handleSubmit}
          disabled={!canSubmit}
          loading={busy}
        />

        <Pressable
          onPress={switchMode}
          accessibilityRole="button"
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={textStyles.label}>
            {mode === "signIn" ? "New here? Create an account" : "Have an account? Sign in"}
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cyan },
  content: { flex: 1, justifyContent: "center", alignItems: "center", gap: spacing.lg, padding: spacing.xl },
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
