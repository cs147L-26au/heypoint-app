// Profile and friends screen (Figma: Profile frame and "remove this friend?" popup). Owner: Yinlin.
// My account details, friend requests, my friends, and search to add someone by username.
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActionButton } from "../components/ActionButton";
import { BackButton } from "../components/BackButton";
import { ConfirmPopup } from "../components/ConfirmPopup";
import { FriendRow } from "../components/FriendRow";
import { FriendSearch } from "../components/FriendSearch";
import { ProfileFields } from "../components/ProfileFields";
import { useSession } from "../context/SessionContext";
import { useFriendships } from "../hooks/useFriendships";
import { showToast } from "../lib/toast";
import type { Profile } from "../types/heypoint";
import { colors, radius, spacing, textStyles } from "../theme";

export default function FriendsScreen() {
  const f = useFriendships();
  const { refresh } = f;
  const { signOut } = useSession();
  const [removing, setRemoving] = useState<Profile | null>(null);

  // Pick up requests people sent while this screen was closed.
  useFocusEffect(useCallback(() => void refresh(), [refresh]));

  const statusOf = (id: string) =>
    f.friends.some((p) => p.id === id)
      ? "Friends"
      : f.sent.some((p) => p.id === id)
        ? "Requested"
        : f.requests.some((p) => p.id === id)
          ? "Asked you"
          : null;

  const handleAdd = async (p: Profile) => {
    const accepting = statusOf(p.id) === "Asked you";
    await f.sendRequest(p.id);
    showToast(accepting ? `You and ${p.username} are friends` : `Request sent to ${p.username}`);
  };

  // Errors show in f.error at the top of the list, so these only need to not crash.
  const respond = (p: Profile, accept: boolean) => f.respond(p.id, accept).catch(() => {});

  const handleSignOut = () => {
    signOut().catch(() => showToast("Couldn't sign out. Try again."));
  };

  // Close the popup right away; the row disappears when the list reloads.
  const confirmRemove = () => {
    if (!removing) return;
    const friend = removing;
    setRemoving(null);
    f.remove(friend.id).catch(() => {});
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right", "bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.headerRow}>
            <BackButton />
            <View style={styles.header} accessibilityRole="header">
              <MaterialIcons name="person-outline" size={36} color={colors.cyan} />
              <Text style={textStyles.heading}>Profile</Text>
            </View>
          </View>

          <ProfileFields />

          {f.error ? <Text style={[textStyles.message, styles.error]}>{f.error}</Text> : null}

          {f.requests.length > 0 ? (
            <>
              <Text style={[textStyles.heading, styles.section]}>Requests</Text>
              {f.requests.map((p) => (
                <FriendRow
                  key={p.id}
                  person={p}
                  actions={
                    <>
                      <ActionButton label="Accept" variant="collect" size="sm" onPress={() => respond(p, true)} />
                      <ActionButton label="Decline" variant="delete" size="sm" onPress={() => respond(p, false)} />
                    </>
                  }
                />
              ))}
            </>
          ) : null}

          <Text style={[textStyles.heading, styles.section]}>My Friends</Text>
          {f.friends.map((p) => (
            <FriendRow key={p.id} person={p} onRemove={() => setRemoving(p)} />
          ))}
          {!f.loading && f.friends.length === 0 ? (
            <Text style={[textStyles.label, styles.empty]}>
              No friends yet. Search for a username below to add someone.
            </Text>
          ) : null}
          {f.sent.length > 0 ? (
            <Text style={[textStyles.label, styles.empty]}>
              Waiting on: {f.sent.map((p) => p.username).join(", ")}
            </Text>
          ) : null}

          {/* Signing out sends me to the Welcome screen (the guard in _layout.tsx). */}
          <Pressable
            onPress={handleSignOut}
            accessibilityRole="button"
            style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
          >
            <MaterialIcons name="logout" size={20} color={colors.ink} />
            <Text style={textStyles.button}>Sign Out</Text>
          </Pressable>
        </ScrollView>

        <View style={styles.bottom}>
          <FriendSearch search={f.search} onAdd={handleAdd} statusOf={statusOf} />
        </View>
      </KeyboardAvoidingView>

      {/* Last child, so it covers the whole screen (see ConfirmPopup). */}
      <ConfirmPopup
        visible={removing !== null}
        message="Are you sure you want to remove this friend?"
        confirmLabel="Remove"
        cancelLabel="Don’t Remove"
        onConfirm={confirmRemove}
        onCancel={() => setRemoving(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cyan },
  flex: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  headerRow: { flexDirection: "row", alignItems: "center", gap: spacing.lg, marginBottom: spacing.sm },
  header: {
    flex: 1,
    height: 80,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  section: { textAlign: "center", marginTop: spacing.md },
  empty: { textAlign: "center" },
  error: {
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.pink,
    backgroundColor: colors.white,
  },
  signOut: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    height: 48,
    marginTop: spacing.xl,
    borderRadius: radius.button,
    // Same as the Delete buttons (ActionButton "delete").
    borderWidth: 2,
    borderColor: colors.pinkBorder,
    backgroundColor: colors.pink,
  },
  pressed: { opacity: 0.7 },
  bottom: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.sm },
});
