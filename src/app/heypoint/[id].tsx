// View card (Figma 156:1903): a HeyPoint someone left for you, or one you sent. Presented as a
// transparent modal over the map (src/app/_layout.tsx). Collect and Trash save to Supabase.
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { ActionButton } from "../../components/ActionButton";
import { ConfirmPopup } from "../../components/ConfirmPopup";
import { HeyPointCard } from "../../components/HeyPointCard";
import { RepliesSection } from "../../components/RepliesSection";
import { TrashButton } from "../../components/TrashButton";
import { useConfirmDelete } from "../../hooks/useConfirmDelete";
import { useHeyPoints } from "../../hooks/useHeyPoints";
import { goBack } from "../../lib/nav";
import { colors, radius, spacing, textStyles } from "../../theme";
import type { HeyPointList } from "../../types/heypoint";

const CARD_WIDTH = 300;
const CONTENT_WIDTH = 204; // photo and message box, centered in the card

export default function HeyPointScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const hp = useHeyPoints();
  const lists: HeyPointList[] = ["undiscovered", "collected", "created"];
  const list = lists.find((l) => hp[l].some((h) => h.id === id));
  const heypoint = list ? hp[list].find((h) => h.id === id) : undefined;
  const sentByMe = list === "created";
  const [confirming, setConfirming] = useState(false);
  const replyDelete = useConfirmDelete();
  const { height } = useWindowDimensions();

  // Close first so the card doesn't flash "gone" when the store drops it; show any error after.
  const run = (action: () => Promise<void>) => {
    goBack();
    action().catch((e) =>
      Alert.alert(
        "Something went wrong",
        e instanceof Error ? e.message : String(e),
      ),
    );
  };
  const collect = () => run(() => hp.collectHeyPoint(id));
  const trash = () => list && run(() => hp.deleteHeyPoint(id, list));
  // Replace this card with the compose card in edit mode, so the two don't stack.
  const edit = () => router.replace({ pathname: "/create/compose", params: { editId: id } });

  return (
    <View style={styles.backdrop}>
      {heypoint ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.cardWrap}
        >
          {/* The card scrolls, so a long thread of replies stays reachable. */}
          <ScrollView
            style={{ maxHeight: height * 0.85 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
          <HeyPointCard tab="exit" topRight={<TrashButton onPress={() => setConfirming(true)} />}>
            <View style={styles.body}>
              {/* No photo box at all for a text-only HeyPoint. */}
              {heypoint.image_url ? (
                <View style={styles.photo}>
                  <Image
                    source={{ uri: heypoint.image_url }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                  />
                </View>
              ) : null}

              <View style={styles.fromRow}>
                <MaterialIcons
                  name="person-outline"
                  size={20}
                  color={colors.ink}
                />
                <Text style={textStyles.label}>
                  {sentByMe
                    ? `To: ${hp.nameFor(heypoint.recipient_id)}`
                    : `From: ${hp.nameFor(heypoint.sender_id)}`}
                </Text>
              </View>

              <View style={styles.messageBox}>
                <Text style={textStyles.message}>{heypoint.text ?? ""}</Text>
                {list === "undiscovered" ? (
                  <View style={styles.collect}>
                    <ActionButton
                      label="Collect"
                      variant="collect"
                      size="sm"
                      onPress={collect}
                    />
                  </View>
                ) : null}
                {/* Task 11: the sender can edit until it's collected. Same spot as Collect. */}
                {sentByMe && !heypoint.collected_at ? (
                  <View style={styles.collect}>
                    <ActionButton label="Edit" variant="collect" size="sm" onPress={edit} />
                  </View>
                ) : null}
              </View>

              <View style={styles.replies}>
                <RepliesSection
                  heypointId={heypoint.id}
                  collected={list !== "undiscovered"}
                  nameFor={hp.nameFor}
                  askDelete={replyDelete.ask}
                />
              </View>
            </View>
          </HeyPointCard>
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        <View style={{ alignItems: "center", gap: spacing.lg }}>
          <Text style={textStyles.label}>This HeyPoint is gone.</Text>
          <ActionButton
            label="Close"
            variant="collect"
            size="sm"
            onPress={() => goBack()}
          />
        </View>
      )}
      {/* Delete closes this screen with the popup still open, so both leave in one fade. */}
      <ConfirmPopup visible={confirming} onCancel={() => setConfirming(false)} onConfirm={trash} />
      {replyDelete.popup}
    </View>
  );
}

const styles = StyleSheet.create({
  // Transparent, so the map shows around the card.
  backdrop: { flex: 1, alignItems: "center", justifyContent: "center" },
  cardWrap: { width: CARD_WIDTH },
  body: { paddingTop: spacing.md },
  photo: {
    width: CONTENT_WIDTH,
    height: 104,
    alignSelf: "center",
    borderRadius: radius.sm,
    overflow: "hidden",
    backgroundColor: colors.placeholder,
  },
  fromRow: {
    width: CONTENT_WIDTH,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  messageBox: {
    width: CONTENT_WIDTH,
    minHeight: 119,
    alignSelf: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.lg,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  // Overlaps the box's bottom edge and sticks out past its right edge, as in Figma.
  collect: { position: "absolute", right: -20, bottom: -spacing.md },
  replies: { marginTop: spacing.xxl },
});
