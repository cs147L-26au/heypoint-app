import { Stack, router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import MapView, { type MapPressEvent, type Region } from "react-native-maps";

import { HeyPointMarkers } from "../components/HeyPointMarkers";
import { MapOverlay } from "../components/MapOverlay";
import { MapAnimLayer } from "../components/MapAnimLayer";
import { TooFarPopup } from "../components/TooFarPopup";
import { UnlockCircle } from "../components/UnlockCircle";
import { UserDot } from "../components/UserDot";
import { useHeyPoints } from "../hooks/useHeyPoints";
import { useLocation, type LocationCoords } from "../hooks/useLocation";
import { useProximity } from "../hooks/useProximity";
import { MAP_PROVIDER } from "../lib/mapStyle";
import { colors } from "../theme";

const FIX_WAIT_MS = 3000;
// Stanford Main Quad: the fallback when there is no location, and the zoom level for the map.
const MAIN_QUAD: Region = {
  latitude: 37.4275,
  longitude: -122.1697,
  latitudeDelta: 0.005,
  longitudeDelta: 0.005,
};

export default function HomeScreen() {
  const { coords, lastKnown, error } = useLocation();
  // Where the map first opens: my location, or Main Quad if there is no fix (error or slow GPS).
  const [initialRegion, setInitialRegion] = useState<Region | null>(null);
  useEffect(() => {
    if (initialRegion) return;
    const start = coords ?? lastKnown;
    if (start) return setInitialRegion({ ...MAIN_QUAD, latitude: start.latitude, longitude: start.longitude });
    if (error) return setInitialRegion(MAIN_QUAD);
    const t = setTimeout(() => setInitialRegion(MAIN_QUAD), FIX_WAIT_MS);
    return () => clearTimeout(t);
  }, [coords, lastKnown, error, initialRegion]);
  const mapRef = useRef<MapView>(null);
  const didFirstFix = useRef(false);
  const [following, setFollowing] = useState(true);
  const followingRef = useRef(following);
  followingRef.current = following;

  const { undiscovered, collected, created, refresh } = useHeyPoints();
  // Reload whenever the map comes back into view, to pick up HeyPoints friends sent meanwhile.
  useFocusEffect(useCallback(() => void refresh(), [refresh]));
  const [showBadge, setShowBadge] = useState(true);
  const { badge, handleSelect, clearSelection, locked } = useProximity(coords, {
    undiscovered,
    collected,
    created,
  });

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
    clearSelection();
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

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      {initialRegion ? (
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          provider={MAP_PROVIDER}
          initialRegion={initialRegion}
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
      ) : null}

      <MapAnimLayer mapRef={mapRef} />

      <MapOverlay
        hasLocation={!!coords}
        error={error}
        badge={badge}
        showBadge={showBadge}
        onToggleBadge={() => setShowBadge((v) => !v)}
        onRecenter={handleRecenter}
        onAddPin={openPinDrop}
      />

      {/* Last child, so it covers the whole screen (see Popup). */}
      <TooFarPopup
        visible={!!locked}
        meters={locked?.meters ?? null}
        inRange={locked?.inRange ?? false}
        onDismiss={() => locked?.dismiss()}
        onOpen={() => locked?.open()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cyan },
});
