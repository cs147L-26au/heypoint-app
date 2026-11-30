import { Stack, router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { type MapPressEvent, type Region } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BadgeToggleButton } from "../components/BadgeToggleButton";
import { DistanceBadge } from "../components/DistanceBadge";
import { DomeButton } from "../components/DomeButton";
import { HeyPointMarkers } from "../components/HeyPointMarkers";
import { InventoryChip } from "../components/InventoryChip";
import { LocationErrorCard } from "../components/LocationErrorCard";
import { ProfileChip } from "../components/ProfileChip";
import { RecenterButton } from "../components/RecenterButton";
import { UnlockCircle } from "../components/UnlockCircle";
import { UserDot } from "../components/UserDot";
import { useSession } from "../context/SessionContext";
import { useBadgeTarget } from "../hooks/useBadgeTarget";
import { useLocation, type LocationCoords } from "../hooks/useLocation";
import { useHeyPoints } from "../hooks/useHeyPoints";
import { useTestPin } from "../hooks/useTestPin";
import { MAP_PROVIDER } from "../lib/mapStyle";
import { colors, radius, spacing, textStyles } from "../theme";

// Stanford Main Quad, shown until the first location fix arrives.
const MAIN_QUAD: Region = {
  latitude: 37.4275,
  longitude: -122.1697,
  latitudeDelta: 0.005,
  longitudeDelta: 0.005,
};
const CHIP_HEIGHT = 50;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { coords, error } = useLocation();
  const mapRef = useRef<MapView>(null);
  const didFirstFix = useRef(false);
  const [following, setFollowing] = useState(true);
  const followingRef = useRef(following);
  followingRef.current = following;

  const {
    undiscovered: savedUndiscovered,
    collected,
    created,
    refresh,
  } = useHeyPoints();
  // Reload whenever the map comes back into view, to pick up HeyPoints friends sent meanwhile.
  useFocusEffect(useCallback(() => void refresh(), [refresh]));
  const { testPins, addTestPin } = useTestPin();
  const { signOut } = useSession();
  const undiscovered = useMemo(
    () => [...savedUndiscovered, ...testPins],
    [savedUndiscovered, testPins],
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showBadge, setShowBadge] = useState(true);
  const badge = useBadgeTarget(coords, selectedId, {
    undiscovered,
    collected,
    created,
  });

  // Tapping a pin selects it (for the distance badge) and opens its card.
  // TODO(Sprint 2, Lisa): only open it within UNLOCK_RADIUS_M; farther away, show the locked card.
  const handleSelect = (id: string) => {
    setSelectedId(id);
    router.push({ pathname: "/heypoint/[id]", params: { id } });
  };

  // Pass my current location so pin drop can place the pin right away (no wait for a new fix).
  const openPinDrop = () =>
    router.push(
      coords
        ? { pathname: "/create/place", params: { lat: String(coords.latitude), lng: String(coords.longitude) } }
        : "/create/place",
    );

  // On iPhone a marker tap also fires the map's onPress, with action "marker-press".
  const handleMapPress = (e: MapPressEvent) => {
    if (e.nativeEvent.action === "marker-press") return;
    setSelectedId(null);
  };

  const goTo = (c: LocationCoords) =>
    mapRef.current?.animateToRegion(
      { ...MAIN_QUAD, latitude: c.latitude, longitude: c.longitude },
      500,
    );

  useEffect(() => {
    if (!coords) return;
    if (!didFirstFix.current) {
      didFirstFix.current = true;
      goTo(coords);
    } else if (followingRef.current && Platform.OS !== "ios") {
      // iOS follows natively (followsUserLocation below): moving the camera from JS
      // there makes Apple Maps freeze or hide the blue dot while walking.
      mapRef.current?.animateCamera(
        { center: { latitude: coords.latitude, longitude: coords.longitude } },
        { duration: 500 },
      );
    }
  }, [coords]);

  // onPanDrag fires on both Google Maps (Android) and Apple Maps (iPhone), and not for
  // our own animations, so it is a reliable "the user took over" signal.
  const handlePanDrag = () => {
    if (followingRef.current) setFollowing(false);
  };

  const handleRecenter = () => {
    setFollowing(true);
    if (coords) goTo(coords);
  };

  const chipBottom = insets.bottom + spacing.xxxl + spacing.xl;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={MAP_PROVIDER}
        initialRegion={MAIN_QUAD}
        showsUserLocation={Platform.OS !== "android"}
        followsUserLocation={following}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        showsCompass={false}
        showsBuildings={false}
        pitchEnabled={false}
        zoomControlEnabled={false}
        onPanDrag={handlePanDrag}
        onPress={handleMapPress}
      >
        {coords ? <UnlockCircle coords={coords} /> : null}
        {coords && Platform.OS === "android" ? (
          <UserDot coords={coords} />
        ) : null}
        <HeyPointMarkers
          undiscovered={undiscovered}
          collected={collected}
          created={created}
          onSelect={handleSelect}
        />
      </MapView>

      {badge && showBadge && !error ? (
        <View
          pointerEvents="none"
          style={[styles.badgeWrap, { top: insets.top + spacing.sm }]}
        >
          <DistanceBadge meters={badge.meters} label={badge.label} />
        </View>
      ) : null}

      {badge && !error ? (
        <View style={[styles.badgeToggle, { top: insets.top + spacing.sm }]}>
          <BadgeToggleButton
            on={showBadge}
            onPress={() => setShowBadge((v) => !v)}
          />
        </View>
      ) : null}

      {error ? (
        <View style={[styles.errorWrap, { top: insets.top + spacing.sm }]}>
          <LocationErrorCard message={error} />
        </View>
      ) : null}

      {/* Development only: hidden in preview and production builds. */}
      {__DEV__ ? (
        <View
          style={[
            styles.devRow,
            { top: insets.top + spacing.xxxl + spacing.xl },
          ]}
        >
          <Pressable
            onPress={() => router.push("/dev")}
            accessibilityRole="link"
            style={styles.devLink}
          >
            <Text style={textStyles.label}>Dev</Text>
          </Pressable>
          <Pressable
            onPress={() => coords && addTestPin(coords)}
            disabled={!coords}
            accessibilityRole="button"
            style={[styles.devLink, !coords && styles.disabled]}
          >
            <Text style={textStyles.label}>Test pin</Text>
          </Pressable>
          {/* TEMPORARY until task 4b adds a real sign-out: switch between test accounts. */}
          <Pressable onPress={() => void signOut()} accessibilityRole="button" style={styles.devLink}>
            <Text style={textStyles.label}>Sign out</Text>
          </Pressable>
        </View>
      ) : null}

      {coords ? (
        <View
          style={[
            styles.recenter,
            { bottom: chipBottom + CHIP_HEIGHT + spacing.md },
          ]}
        >
          <RecenterButton onPress={handleRecenter} />
        </View>
      ) : null}

      <View style={[styles.chip, { bottom: chipBottom }]}>
        <InventoryChip onPress={() => router.push("/inventory")} />
      </View>
      <View style={[styles.profileChip, { bottom: chipBottom }]}>
        <ProfileChip onPress={() => router.push("/friends")} />
      </View>

      <DomeButton variant="add" onPress={openPinDrop} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cyan },
  errorWrap: { position: "absolute", left: spacing.lg, right: spacing.lg },
  badgeWrap: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  badgeToggle: { position: "absolute", right: spacing.lg },
  devRow: {
    position: "absolute",
    left: spacing.lg,
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  disabled: { opacity: 0.5 },
  devLink: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.button,
  },
  recenter: { position: "absolute", right: spacing.lg },
  chip: { position: "absolute", right: 0 },
  profileChip: { position: "absolute", left: 0 },
});
