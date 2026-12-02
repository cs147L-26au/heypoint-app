// Place-pin screen (Figma 129:9977, confirm dome 129:9967). Opened from the Add HeyPoint dome on
// the home map. The pin stays fixed at the center of the screen; you move the map under it, and
// Confirm passes the spot under the pin's tip to compose.
// Also opened from the compose card's "Change location": for a new HeyPoint this screen is still
// under the card, so going back shows it again; for an edit (editId), it opens on the saved spot
// and Confirm returns to the edit card. The location goes through useComposeDraft either way.
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Image, Platform, StyleSheet, View } from "react-native";
import MapView, { type LatLng, type Region } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DomeButton } from "../../components/DomeButton";
import { DragDropBanner } from "../../components/DragDropBanner";
import { LocationErrorCard } from "../../components/LocationErrorCard";
import { UserDot } from "../../components/UserDot";
import { resetDraft, updateDraft } from "../../hooks/useComposeDraft";
import { useLocation } from "../../hooks/useLocation";
import { MAP_PROVIDER } from "../../lib/mapStyle";
import { colors, spacing } from "../../theme";

// Same zoom as the home map, so the screen doesn't jump when it opens.
const DELTA = 0.005;
// The pin starts this far south of me (about 30 m) so it doesn't sit right on the blue dot.
const PIN_OFFSET_LAT = 0.0003;
// require() lets Metro pick the @2x and @3x files. Size is the PNG's size in points.
const PIN = { source: require("../../../assets/markers/marker-created.png"), width: 57, height: 74 };
// How high the pin lifts while the map is moving, and how fast it lifts and drops.
const LIFT = 12;
const LIFT_MS = 150;

/** Route params are strings; null unless both are valid numbers. */
function toLatLng(lat?: string, lng?: string): LatLng | null {
  const latitude = Number(lat);
  const longitude = Number(lng);
  return lat && lng && Number.isFinite(latitude) && Number.isFinite(longitude) ? { latitude, longitude } : null;
}

const pinNear = (c: LatLng): LatLng => ({ latitude: c.latitude - PIN_OFFSET_LAT, longitude: c.longitude });
const regionAt = (c: LatLng) => ({ latitude: c.latitude, longitude: c.longitude, latitudeDelta: DELTA, longitudeDelta: DELTA });

export default function PlaceScreen() {
  const insets = useSafeAreaInsets();
  // The home map passes my location as lat and lng, so the pin can appear right away. When
  // editing, lat and lng are the HeyPoint's saved spot, used exactly (no offset).
  const params = useLocalSearchParams<{ lat?: string; lng?: string; editId?: string }>();
  const editId = params.editId;
  const given = toLatLng(params.lat, params.lng);
  const start = given && !editId ? pinNear(given) : given;
  const { coords, error } = useLocation();
  const mapRef = useRef<MapView>(null);
  // The spot under the pin's tip, i.e. the map's center. Null until the map is on my location.
  const [center, setCenter] = useState<LatLng | null>(start);

  // A new HeyPoint starts with an empty draft. (Coming back from the card doesn't reopen this screen.)
  useEffect(() => {
    if (!editId) resetDraft();
  }, [editId]);
  // False until the map has been moved to me, so the default world view is never taken as a spot.
  const placed = useRef(start !== null);
  // False while the compose card is open over this screen: the banner and Confirm dome hide,
  // and the pin stays on the map behind the card. Closing the card brings them back.
  const [focused, setFocused] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  // The pin starts lifted and drops once the map settles, then lifts again whenever the map moves.
  const lift = useRef(new Animated.Value(-LIFT)).current;
  const lifted = useRef(true);
  const animateLift = (up: boolean) => {
    if (lifted.current === up) return;
    lifted.current = up;
    Animated.timing(lift, { toValue: up ? -LIFT : 0, duration: LIFT_MS, useNativeDriver: true }).start();
  };

  // Opened without a location (e.g. from the dev screen): move to me on the first fix.
  useEffect(() => {
    if (!coords || placed.current) return;
    placed.current = true;
    mapRef.current?.animateToRegion(regionAt(pinNear(coords)), 500);
  }, [coords]);

  const handleRegionChange = () => {
    if (placed.current) animateLift(true);
  };

  const handleRegionChangeComplete = (region: Region) => {
    if (!placed.current) return;
    setCenter({ latitude: region.latitude, longitude: region.longitude });
    animateLift(false);
  };

  const handleConfirm = () => {
    if (!center) return;
    updateDraft({ lat: center.latitude, lng: center.longitude });
    // Editing: back to the edit card, keeping the rest of the edit in progress.
    if (editId) router.replace({ pathname: "/create/compose", params: { editId, fromPlace: "1" } });
    else router.push("/create/compose");
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={MAP_PROVIDER}
        initialRegion={start ? regionAt(start) : undefined}
        onMapReady={() => placed.current && animateLift(false)}
        onRegionChange={handleRegionChange}
        onRegionChangeComplete={handleRegionChangeComplete}
        // Same as the home map: our own dot on Android, to skip Google's accuracy circle.
        showsUserLocation={Platform.OS !== "android"}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        showsCompass={false}
        showsBuildings={false}
        pitchEnabled={false}
      >
        {coords && Platform.OS === "android" ? <UserDot coords={coords} /> : null}
      </MapView>

      {/* Fixed at the screen center (which is the map's center), tip on the spot. Taps pass through. */}
      {center ? (
        <Animated.View style={[styles.pin, { transform: [{ translateY: lift }] }]} pointerEvents="none">
          <Image source={PIN.source} style={{ width: PIN.width, height: PIN.height }} />
        </Animated.View>
      ) : null}

      {focused ? (
        <>
          <View style={[styles.top, { top: insets.top + spacing.sm }]} pointerEvents="box-none">
            {error ? <LocationErrorCard message={error} /> : <DragDropBanner text="Drag and Drop" />}
          </View>

          {/* Disabled look until there's a spot; handleConfirm ignores taps before then. */}
          <View
            style={[StyleSheet.absoluteFill, !center && styles.disabled]}
            pointerEvents={center ? "box-none" : "none"}
          >
            <DomeButton variant="confirm" onPress={handleConfirm} />
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cyan },
  // Bottom-center of the image (the pin's tip) sits exactly on the screen center.
  pin: {
    position: "absolute",
    left: "50%",
    top: "50%",
    marginLeft: -PIN.width / 2,
    marginTop: -PIN.height,
  },
  top: { position: "absolute", left: spacing.lg, right: spacing.lg },
  disabled: { opacity: 0.5 },
});
