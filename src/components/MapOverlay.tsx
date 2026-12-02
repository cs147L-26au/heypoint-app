import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { BadgeTarget } from "../hooks/useBadgeTarget";
import { spacing } from "../theme";
import { BadgeToggleButton } from "./BadgeToggleButton";
import { DevControls } from "./DevControls";
import { DistanceBadge } from "./DistanceBadge";
import { DomeButton } from "./DomeButton";
import { InventoryChip } from "./InventoryChip";
import { LocationErrorCard } from "./LocationErrorCard";
import { ProfileChip } from "./ProfileChip";
import { RecenterButton } from "./RecenterButton";

const CHIP_HEIGHT = 50;

type Props = {
  hasLocation: boolean;
  error: string | null;
  badge: BadgeTarget | null;
  showBadge: boolean;
  onToggleBadge: () => void;
  onRecenter: () => void;
  onAddPin: () => void;
};

/** Everything drawn over the map: distance badge, error card, chips and the add button. */
export function MapOverlay({
  hasLocation,
  error,
  badge,
  showBadge,
  onToggleBadge,
  onRecenter,
  onAddPin,
}: Props) {
  const insets = useSafeAreaInsets();
  const chipBottom = insets.bottom + spacing.xxxl + spacing.xl;

  return (
    <>
      {badge && showBadge && !error ? (
        <View pointerEvents="none" style={[styles.badgeWrap, { top: insets.top + spacing.sm }]}>
          <DistanceBadge meters={badge.meters} label={badge.label} />
        </View>
      ) : null}

      {badge && !error ? (
        <View style={[styles.badgeToggle, { top: insets.top + spacing.sm }]}>
          <BadgeToggleButton on={showBadge} onPress={onToggleBadge} />
        </View>
      ) : null}

      {error ? (
        <View style={[styles.errorWrap, { top: insets.top + spacing.sm }]}>
          <LocationErrorCard message={error} />
        </View>
      ) : null}

      {/* Development only: hidden in preview and production builds. */}
      {__DEV__ ? (
        <View style={[styles.devRow, { top: insets.top + spacing.xxxl + spacing.xl }]}>
          <DevControls />
        </View>
      ) : null}

      {hasLocation ? (
        <View style={[styles.recenter, { bottom: chipBottom + CHIP_HEIGHT + spacing.md }]}>
          <RecenterButton onPress={onRecenter} />
        </View>
      ) : null}

      <View style={[styles.chip, { bottom: chipBottom }]}>
        <InventoryChip onPress={() => router.push("/inventory")} />
      </View>
      <View style={[styles.profileChip, { bottom: chipBottom }]}>
        <ProfileChip onPress={() => router.push("/friends")} />
      </View>

      <DomeButton variant="add" onPress={onAddPin} />
    </>
  );
}

const styles = StyleSheet.create({
  errorWrap: { position: "absolute", left: spacing.lg, right: spacing.lg },
  badgeWrap: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  badgeToggle: { position: "absolute", right: spacing.lg },
  devRow: { position: "absolute", left: spacing.lg },
  recenter: { position: "absolute", right: spacing.lg },
  chip: { position: "absolute", right: 0 },
  profileChip: { position: "absolute", left: 0 },
});
