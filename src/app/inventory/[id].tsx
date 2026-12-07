// Inventory detail (Figma 163:1907): one collected HeyPoint, with trash.
// Trash asks first with ConfirmPopup, then returns to the grid (163:1908).
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../../components/BackButton";
import { ConfirmPopup } from "../../components/ConfirmPopup";
import { HeyPointCard } from "../../components/HeyPointCard";
import { RepliesSheet } from "../../components/RepliesSheet";
import { RepliesToggle } from "../../components/RepliesToggle";
import { TrashButton } from "../../components/TrashButton";
import { useConfirmDelete } from "../../hooks/useConfirmDelete";
import { useHeyPoints } from "../../hooks/useHeyPoints";
import { useReplyThread } from "../../hooks/useReplyThread";
import { goBack } from "../../lib/nav";
import { colors, radius, spacing, textStyles } from "../../theme";

const CONTENT_WIDTH = 246; // photo and message box, centered in the card

export default function InventoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { collected, deleteHeyPoint, nameFor } = useHeyPoints();
  const heypoint = collected.find((h) => h.id === id);
  const [confirming, setConfirming] = useState(false);
  const replyDelete = useConfirmDelete();
  // Everything in the inventory is collected, so replying is always open.
  const thread = useReplyThread(heypoint?.id, true, nameFor);

  // Leaves the popup open: it slides away with the screen instead of vanishing first.
  const trash = () => {
    goBack("/inventory");
    deleteHeyPoint(id, "collected").catch((e) =>
      Alert.alert(
        "Something went wrong",
        e instanceof Error ? e.message : String(e),
      ),
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <BackButton fallback="/inventory" />

        {heypoint ? (
          <HeyPointCard topRight={<TrashButton size="md" onPress={() => setConfirming(true)} />}>
            <View style={styles.body}>
              {/* No photo box at all for a text-only HeyPoint. */}
              {heypoint.image_url ? (
                <View style={styles.photo}>
                  <Image
                    source={{ uri: heypoint.image_url }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                    resizeMethod="resize"
                  />
                </View>
              ) : null}

              <View style={styles.fromRow}>
                <MaterialIcons
                  name="person-outline"
                  size={24}
                  color={colors.ink}
                />
                <Text style={textStyles.label}>
                  From: {nameFor(heypoint.sender_id)}
                </Text>
              </View>

              <View style={styles.messageBox}>
                <Text style={textStyles.message}>{heypoint.text ?? ""}</Text>
              </View>

              <View style={styles.replies}>
                <RepliesToggle collected onOpen={thread.openTab} />
              </View>
            </View>
          </HeyPointCard>
        ) : (
          <Text style={[textStyles.label, styles.missing]}>
            This HeyPoint isn't in your inventory any more.
          </Text>
        )}
      </ScrollView>
      <RepliesSheet thread={thread} askDelete={replyDelete.ask} />
      <ConfirmPopup visible={confirming} onCancel={() => setConfirming(false)} onConfirm={trash} />
      {replyDelete.popup}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cyan },
  // gap: room between the back button and the card, so the trash button clears it (Figma ~89 px)
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: 64,
  },
  body: { paddingTop: spacing.lg },
  photo: {
    width: CONTENT_WIDTH,
    height: 125,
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
    minHeight: 142,
    alignSelf: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.lg,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  replies: { marginTop: spacing.xxl },
  missing: { textAlign: "center" },
});
