// Compose card (Figma 163:1900 empty, 163:1901 recipient, 163:1902 image, 163:1903 text). Owner: Yinlin.
// Presented as a transparent modal over the map screen (see src/app/_layout.tsx). The draft lives in
// useComposeDraft, so "Change location" can go to the map screen and come back without losing it.
// The view card's Edit button passes editId (task 11): the card opens filled in, the recipient is
// locked, and Send becomes Save. The logic is in useComposeFlow; this file draws the card.
import { useLocalSearchParams } from "expo-router";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { ActionButton } from "../../components/ActionButton";
import { ComposeImageBox, ComposeLocationButton, ComposeTextBox } from "../../components/ComposeFields";
import { HeyPointCard } from "../../components/HeyPointCard";
import { RecipientPicker } from "../../components/RecipientPicker";
import { updateDraft } from "../../hooks/useComposeDraft";
import { useComposeFlow, type ComposeParams } from "../../hooks/useComposeFlow";
import { matchFriends, useFriends, type Friend } from "../../hooks/useFriends";
import { pickImage } from "../../lib/pickImage";
import { colors, radius, spacing, textStyles } from "../../theme";

const CARD_WIDTH = 300; // same as the view card
// TEMPORARY: "Change location" is hidden on the edit card until
// supabase/migrations/005_edit_location.sql runs (moving a sent HeyPoint needs it). New HeyPoints
// always show it. The edit code stays; set this to true to bring it back for edits.
const CHANGE_LOCATION_WHEN_EDITING = false;

export default function ComposeScreen() {
  const params = useLocalSearchParams<ComposeParams>();
  const flow = useComposeFlow(params);
  const { draft, edit } = flow;

  const { friends, loading: friendsLoading } = useFriends();
  const noFriends = !friendsLoading && friends.length === 0;
  // Suggestions show while typing, until a friend is chosen; with no friends, "Add a friend first".
  // Never when editing: the recipient is locked.
  const showSuggestions =
    !edit.editing && draft.recipient === null && (noFriends || draft.query.trim().length > 0);
  const suggestions = showSuggestions ? matchFriends(friends, draft.query) : [];

  const handleQueryChange = (value: string) => {
    // Typing a full name picks that friend; any other edit clears the choice.
    const exact = friends.find((f) => f.display_name.toLowerCase() === value.trim().toLowerCase());
    updateDraft({ query: value, recipient: exact ?? null });
  };

  const handleSelect = (f: Friend) => {
    updateDraft({ recipient: f, query: f.display_name });
    Keyboard.dismiss();
  };

  // Return key: if only one friend matches, pick them.
  const handleSubmit = () => {
    if (suggestions.length === 1) handleSelect(suggestions[0]);
  };

  const handlePickImage = async () => {
    Keyboard.dismiss();
    const picked = await pickImage();
    if (picked) updateDraft({ image: picked });
  };

  const handleSend = () => {
    if (!flow.canSend || flow.sending) return;
    Keyboard.dismiss();
    void flow.submit();
  };

  const recipientInput = (
    <TextInput
      value={draft.query}
      onChangeText={handleQueryChange}
      onSubmitEditing={handleSubmit}
      placeholder="Type a name"
      placeholderTextColor={colors.ink}
      autoCapitalize="words"
      autoCorrect={false}
      returnKeyType="done"
      accessibilityLabel="Send to"
      style={[textStyles.label, styles.recipientInput]}
    />
  );

  return (
    <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {/* Tapping outside the card closes the keyboard. */}
      <Pressable style={StyleSheet.absoluteFill} onPress={Keyboard.dismiss} accessible={false} />

      <View style={styles.cardWrap}>
        {/* When editing, the tab just shows who it's for: the recipient can't change. */}
        <HeyPointCard
          tab="sendTo"
          tabInput={edit.editing ? undefined : recipientInput}
          name={edit.recipientName}
        >
          {showSuggestions ? (
            <RecipientPicker options={suggestions} onSelect={handleSelect} noFriends={noFriends} />
          ) : null}

          <ComposeImageBox
            uri={draft.image?.uri ?? edit.original?.image_url ?? null}
            onPress={handlePickImage}
          />
          <ComposeTextBox value={draft.text} onChangeText={(text) => updateDraft({ text })} />
          {!edit.editing || CHANGE_LOCATION_WHEN_EDITING ? (
            <ComposeLocationButton onPress={flow.changeLocation} />
          ) : null}

          {!flow.hasPin ? (
            <Text style={textStyles.label}>No pin location. Tap Change location to place it.</Text>
          ) : null}

          {flow.error ? (
            <View style={styles.error} accessibilityRole="alert">
              <Text style={textStyles.message}>{flow.error}</Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            <ActionButton
              label={edit.editing ? "Cancel" : "Delete"}
              variant={edit.editing ? "cancel" : "delete"}
              onPress={flow.discard}
              disabled={flow.sending}
            />
            <ActionButton
              label={edit.editing ? "Save" : "Send"}
              variant="send"
              onPress={handleSend}
              disabled={!flow.canSend}
              loading={flow.sending}
            />
          </View>
        </HeyPointCard>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // Transparent, so the map screen shows around the card.
  backdrop: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  cardWrap: { width: CARD_WIDTH },
  // Padding 0 keeps the field inside the tab's 32 px height on Android.
  recipientInput: { minWidth: 96, paddingVertical: 0, paddingHorizontal: 0 },
  error: {
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.pink,
    backgroundColor: colors.white,
  },
  actions: { flexDirection: "row", justifyContent: "space-between" },
});
