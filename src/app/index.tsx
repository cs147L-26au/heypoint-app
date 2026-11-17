import { Stack, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { type Region } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DomeButton } from "../components/DomeButton";
import { InventoryChip } from "../components/InventoryChip";
import { LocationErrorCard } from "../components/LocationErrorCard";
import { RecenterButton } from "../components/RecenterButton";
import { useLocation, type LocationCoords } from "../hooks/useLocation";
import { MAP_PROVIDER, heypointMapStyle } from "../lib/mapStyle";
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

  const goTo = (c: LocationCoords) =>
    mapRef.current?.animateToRegion({ ...MAIN_QUAD, latitude: c.latitude, longitude: c.longitude }, 500);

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
        customMapStyle={heypointMapStyle}
        initialRegion={MAIN_QUAD}
        showsUserLocation
        followsUserLocation={following}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        showsCompass={false}
        zoomControlEnabled={false}
        onPanDrag={handlePanDrag}
      />

      {error ? (
        <View style={[styles.errorWrap, { top: insets.top + spacing.sm }]}>
          <LocationErrorCard message={error} />
        </View>
      ) : null}

      {/* Development only: hidden in preview and production builds. */}
      {__DEV__ ? (
        <Pressable
          onPress={() => router.push("/dev")}
          accessibilityRole="link"
          style={[styles.devLink, { bottom: insets.bottom + spacing.lg }]}
        >
          <Text style={textStyles.label}>Dev</Text>
        </Pressable>
      ) : null}

      {coords ? (
        <View style={[styles.recenter, { bottom: chipBottom + CHIP_HEIGHT + spacing.md }]}>
          <RecenterButton onPress={handleRecenter} />
        </View>
      ) : null}

      <View style={[styles.chip, { bottom: chipBottom }]}>
        <InventoryChip onPress={() => router.push("/inventory")} />
      </View>

      <DomeButton variant="add" onPress={() => router.push("/create/place")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cyan },
  errorWrap: { position: "absolute", left: spacing.lg, right: spacing.lg },
  devLink: {
    position: "absolute",
    left: spacing.lg,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.button,
  },
  recenter: { position: "absolute", right: spacing.lg },
  chip: { position: "absolute", right: 0 },
});
