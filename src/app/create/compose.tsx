// Compose card (Figma 163:1900 empty, 163:1901 recipient, 163:1902 image, 163:1903 text). Owner: Yinlin.
// Presented as a transparent modal over the pin-drop map (see src/app/_layout.tsx).
// create/place passes the pin as lat and lng params. The view card's Edit button passes editId
// instead (task 11): the card opens filled in, the recipient is locked, and Send becomes Save.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { ActionButton } from "../../components/ActionButton";
import { ComposeImageBox, ComposeTextBox } from "../../components/ComposeFields";
import { HeyPointCard } from "../../components/HeyPointCard";
import { RecipientPicker } from "../../components/RecipientPicker";
import { useEditHeyPoint } from "../../hooks/useEditHeyPoint";
import { matchFriends, useFriends, type Friend } from "../../hooks/useFriends";
import { useSendHeyPoint } from "../../hooks/useSendHeyPoint";
import { goBack } from "../../lib/nav";
import { pickImage, type PickedImage } from "../../lib/pickImage";
import { showToast } from "../../lib/toast";
import { colors, radius, spacing, textStyles } from "../../theme";

const CARD_WIDTH = 300; // same as the view card

/** Closes the compose card and the pin-drop screen behind it, back to the home map. */
function backToMap() {
  if (router.canDismiss()) router.dismissAll();
  else router.replace("/"); // opened directly, e.g. from the dev screen
}

export default function ComposeScreen() {
  const params = useLocalSearchParams<{ lat?: string; lng?: string; editId?: string }>();
  const lat = Number(params.lat);
  const lng = Number(params.lng);
  const hasPin = Number.isFinite(lat) && Number.isFinite(lng);
  const edit = useEditHeyPoint(params.editId);

  const { friends, loading: friendsLoading } = useFriends();
  const noFriends = !friendsLoading && friends.length === 0;
  const [query, setQuery] = useState("");
  const [recipient, setRecipient] = useState<Friend | null>(null);
  /** A newly picked photo. When editing, null keeps the current one. */
  const [image, setImage] = useState<PickedImage | null>(null);
  const [text, setText] = useState(edit.original?.text ?? "");
  const { send, sending: sendBusy, error: sendError } = useSendHeyPoint();
  const sending = sendBusy || edit.saving;
  const error = edit.editing ? (edit.error ?? edit.blocked) : sendError;

  // Suggestions show while typing, until a friend is chosen; with no friends, "Add a friend first".
  // Never when editing: the recipient is locked.
  const showSuggestions = !edit.editing && recipient === null && (noFriends || query.trim().length > 0);
  const suggestions = showSuggestions ? matchFriends(friends, query) : [];
  // The photo is optional; text is required (a HeyPoint needs at least one of the two).
  const hasText = text.trim().length > 0;
  const canSend = edit.editing ? hasText && !edit.blocked : hasPin && recipient !== null && hasText;

  const handleQueryChange = (value: string) => {
    setQuery(value);
    // Typing a full name picks that friend; any other edit clears the choice.
    const exact = friends.find(
      (f) => f.display_name.toLowerCase() === value.trim().toLowerCase(),
    );
    setRecipient(exact ?? null);
  };

  const handleSelect = (f: Friend) => {
    setRecipient(f);
    setQuery(f.display_name);
    Keyboard.dismiss();
  };

  // Return key: if only one friend matches, pick them.
  const handleSubmit = () => {
    if (suggestions.length === 1) handleSelect(suggestions[0]);
  };

  const handlePickImage = async () => {
    Keyboard.dismiss();
    const picked = await pickImage();
    if (picked) setImage(picked);
  };

  // Delete throws the draft away right away. When editing, Cancel leaves without saving.
  const handleDelete = edit.editing ? () => goBack() : backToMap;

  const handleSend = async () => {
    if (!canSend || sending) return;
    Keyboard.dismiss();
    if (edit.editing) {
      if (await edit.save({ image, text })) {
        showToast("HeyPoint updated");
        goBack();
      }
      return;
    }
    if (!recipient) return;
    const saved = await send({ lat, lng, recipientId: recipient.id, image, text });
    // On failure, stay on the card with the draft intact; the error shows above the buttons.
    if (!saved) return;
    showToast("HeyPoint sent");
    backToMap();
  };

  const recipientInput = (
    <TextInput
      value={query}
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
    <KeyboardAvoidingView
      style={styles.backdrop}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Tapping outside the card closes the keyboard. */}
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={Keyboard.dismiss}
        accessible={false}
      />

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
            uri={image?.uri ?? edit.original?.image_url ?? null}
            onPress={handlePickImage}
          />
          <ComposeTextBox value={text} onChangeText={setText} />

          {!hasPin && !edit.editing ? (
            <Text style={textStyles.label}>
              No pin location. Go back and drop the pin again.
            </Text>
          ) : null}

          {error ? (
            <View style={styles.error} accessibilityRole="alert">
              <Text style={textStyles.message}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            <ActionButton
              label={edit.editing ? "Cancel" : "Delete"}
              variant={edit.editing ? "cancel" : "delete"}
              onPress={handleDelete}
              disabled={sending}
            />
            <ActionButton
              label={edit.editing ? "Save" : "Send"}
              variant="send"
              onPress={handleSend}
              disabled={!canSend}
              loading={sending}
            />
          </View>
        </HeyPointCard>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // Transparent, so the pin-drop map shows around the card.
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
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
