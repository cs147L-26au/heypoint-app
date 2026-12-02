import { useState } from "react";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActionButton } from "./ActionButton";
import { colors, radius, spacing, textStyles } from "../theme";

type Props = {
  title: string;
  /** The pin bubble on the title card: smiley for Log in, plain pink for Sign Up. */
  bubble: "smiley" | "plain";
  submitLabel: string;
  /** Throws a readable error on failure; on success the session changes and _layout.tsx moves on. */
  onSubmit: (email: string, password: string) => Promise<void>;
  /** e.g. "New here? Create an Account" */
  switchLabel: string;
  onSwitch: () => void;
};

// Figma: Log in and Sign Up screens. The bubbles are the map markers from assets/markers.
const BUBBLES = {
  smiley: { source: require("../../assets/markers/marker-discovered.png"), width: 59, height: 77 },
  plain: { source: require("../../assets/markers/marker-created.png"), width: 57, height: 74 },
} as const;
const MIN_PASSWORD = 6; // Supabase's default minimum

export function AuthForm({ title, bubble, submitLabel, onSubmit, switchLabel, onSwitch }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const b = BUBBLES[bubble];

  const canSubmit = email.trim().length > 0 && password.length >= MIN_PASSWORD && !busy;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      await onSubmit(email, password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.titleCard}>
            <Image source={b.source} style={[styles.bubble, { width: b.width, height: b.height }]} />
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
          </View>

          <View style={styles.fields}>
            <Text style={textStyles.title}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              autoComplete="email"
              accessibilityLabel="Email"
              style={[textStyles.message, styles.input]}
            />
            <Text style={[textStyles.title, styles.passwordLabel]}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              textContentType={bubble === "smiley" ? "password" : "newPassword"}
              placeholder={`${MIN_PASSWORD}+ characters`}
              placeholderTextColor={colors.placeholder}
              onSubmitEditing={handleSubmit}
              returnKeyType="go"
              accessibilityLabel="Password"
              style={[textStyles.message, styles.input]}
            />
            <Pressable onPress={onSwitch} accessibilityRole="link" hitSlop={spacing.sm} style={({ pressed }) => pressed && styles.pressed}>
              <Text style={textStyles.button}>{switchLabel}</Text>
            </Pressable>
          </View>

          {error ? (
            <View style={styles.error} accessibilityRole="alert">
              <Text style={textStyles.message}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.submit}>
            <ActionButton label={submitLabel} variant="collect" onPress={handleSubmit} disabled={!canSubmit} loading={busy} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cyan },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.xxxl * 2, paddingBottom: spacing.xxl, gap: spacing.xxxl },
  // White card with the title; the bubble overlaps its top-left corner.
  titleCard: {
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.button,
    backgroundColor: colors.white,
  },
  bubble: { position: "absolute", left: -spacing.md, top: -54 },
  title: { ...textStyles.heading, textAlign: "center" },
  fields: { gap: spacing.sm, marginTop: spacing.xxl },
  passwordLabel: { marginTop: spacing.md },
  input: {
    height: 58,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.button,
    backgroundColor: colors.white,
    color: colors.ink,
    marginBottom: spacing.xs,
  },
  error: { padding: spacing.md, borderRadius: radius.sm, borderWidth: 2, borderColor: colors.pink, backgroundColor: colors.white },
  submit: { alignItems: "center" },
  pressed: { opacity: 0.7 },
});
