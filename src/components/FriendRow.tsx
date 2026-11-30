import { Image, StyleSheet, Text, View } from "react-native";
import type { ReactNode } from "react";

import NotificationFace from "../../assets/svg/notification-face.svg";
import type { Profile } from "../types/heypoint";
import { colors, radius, spacing, textStyles } from "../theme";
import { TrashButton } from "./TrashButton";

const AVATAR = 52;

/** The person's photo, or the pink smiley from the component library when they have none. */
export function FriendAvatar({ uri, size = AVATAR }: { uri: string | null; size?: number }) {
  const round = { width: size, height: size, borderRadius: size / 2 };
  return uri ? (
    <Image source={{ uri }} style={round} accessibilityIgnoresInvertColors />
  ) : (
    <NotificationFace width={size} height={size} />
  );
}

type Props = {
  person: Profile;
  /** Shows the round pink trash button on the row's top-right corner. */
  onRemove?: () => void;
  /** Buttons on the right instead, e.g. Accept and Decline for a request. */
  actions?: ReactNode;
};

// Figma: a "My Friends" row on the friends screen: avatar, name, trash on the corner.
export function FriendRow({ person, onRemove, actions }: Props) {
  const name = person.display_name || person.username || "Someone";
  return (
    <View style={styles.row}>
      <FriendAvatar uri={person.avatar_url} />
      <Text style={[textStyles.title, styles.name]} numberOfLines={1}>
        {name}
      </Text>
      {actions ? <View style={styles.actions}>{actions}</View> : null}
      {onRemove ? (
        <View style={styles.trash}>
          <TrashButton size="md" onPress={onRemove} accessibilityLabel={`Remove ${name}`} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    minHeight: 68,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  name: { flex: 1 },
  actions: { gap: spacing.xs },
  // Sits half off the row's top-right corner, as in Figma.
  trash: { position: "absolute", top: -spacing.md, right: -spacing.sm },
});
