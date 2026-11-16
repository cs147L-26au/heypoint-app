// View card (Figma 156:1903): a HeyPoint someone left for you. Presented as a
// transparent modal over the map (src/app/_layout.tsx). Collect, Trash and Exit just close it for now.
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router, useLocalSearchParams } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";

import { ActionButton } from "../../components/ActionButton";
import { HeyPointCard } from "../../components/HeyPointCard";
import { TrashButton } from "../../components/TrashButton";
import { useMockHeyPoints } from "../../hooks/useMockHeyPoints";
import { mockUserName } from "../../lib/mockHeyPoints";
import { colors, radius, spacing, textStyles } from "../../theme";

const CARD_WIDTH = 300;
const CONTENT_WIDTH = 204; // photo and message box, centered in the card

function close() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

export default function HeyPointScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { undiscovered } = useMockHeyPoints();
  const heypoint = undiscovered.find((h) => h.id === id);

  return (
    // TODO(map): drop this cyan backdrop once the map is behind this modal, so the map shows through.
    <View style={styles.backdrop}>
      {heypoint ? (
        <View style={styles.cardWrap}>
          <HeyPointCard tab="exit" onTabPress={close} topRight={<TrashButton onPress={close} />}>
            <View style={styles.body}>
              <View style={styles.photo}>
                {heypoint.image_url ? (
                  <Image source={{ uri: heypoint.image_url }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                ) : null}
              </View>

              <View style={styles.fromRow}>
                <MaterialIcons name="person-outline" size={20} color={colors.ink} />
                <Text style={textStyles.label}>From: {mockUserName(heypoint.sender_id)}</Text>
              </View>

              <View style={styles.messageBox}>
                <Text style={textStyles.message}>{heypoint.text ?? ""}</Text>
                <View style={styles.collect}>
                  <ActionButton label="Collect" variant="collect" size="sm" onPress={close} />
                </View>
              </View>

              <View style={styles.reply} accessibilityState={{ disabled: true }}>
                <Text style={textStyles.label}>Reply:</Text>
              </View>
            </View>
          </HeyPointCard>
        </View>
      ) : (
        <View style={{ alignItems: "center", gap: spacing.lg }}>
          <Text style={textStyles.label}>This HeyPoint is gone.</Text>
          <ActionButton label="Close" variant="collect" size="sm" onPress={close} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.cyan },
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
  reply: {
    marginTop: spacing.xxl,
    height: 38,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
});
