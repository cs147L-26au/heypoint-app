// Drag-and-drop pin screen (Figma 129:9977, confirm dome 129:9967). Owner: Yinlin.
// Opened from the Add HeyPoint dome on the home map; Confirm passes the pin to compose.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Image, Platform, StyleSheet, View } from "react-native";
import MapView, { Marker, type LatLng, type MarkerDragStartEndEvent } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DomeButton } from "../../components/DomeButton";
import { DragDropBanner } from "../../components/DragDropBanner";
import { LocationErrorCard } from "../../components/LocationErrorCard";
import { UserDot } from "../../components/UserDot";
import { useLocation } from "../../hooks/useLocation";
import { MAP_PROVIDER } from "../../lib/mapStyle";
import { colors, spacing } from "../../theme";

// Same zoom as the home map, so the screen doesn't jump when it opens.
const DELTA = 0.005;
// The new pin starts this far south of me (about 30 m) so it doesn't cover the blue dot.
const PIN_OFFSET_LAT = 0.0003;
// require() lets Metro pick the @2x and @3x files. Size is the PNG's size in points.
const PIN = { source: require("../../../assets/markers/marker-created.png"), width: 57, height: 74 };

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
  // The home map passes my location as lat and lng, so the pin can drop right away.
  const params = useLocalSearchParams<{ lat?: string; lng?: string }>();
  const start = toLatLng(params.lat, params.lng);
  const { coords, error } = useLocation();
  const mapRef = useRef<MapView>(null);
  const [pin, setPin] = useState<LatLng | null>(() => (start ? pinNear(start) : null));
  const [pinLoaded, setPinLoaded] = useState(false);

  // Opened without a location (e.g. from the dev screen): drop the pin on the first fix instead.
  // After that, only dragging moves it.
  useEffect(() => {
    if (!coords || pin) return;
    setPin(pinNear(coords));
    mapRef.current?.animateToRegion(regionAt(coords), 500);
  }, [coords, pin]);

  const handleDragEnd = (e: MarkerDragStartEndEvent) => setPin(e.nativeEvent.coordinate);

  const handleConfirm = () => {
    if (!pin) return;
    // Router params are strings; compose turns them back into numbers.
    router.push({
      pathname: "/create/compose",
      params: { lat: String(pin.latitude), lng: String(pin.longitude) },
    });
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={MAP_PROVIDER}
        initialRegion={start ? regionAt(start) : coords ? regionAt(coords) : undefined}
        // Same as the home map: our own dot on Android, to skip Google's accuracy circle.
        showsUserLocation={Platform.OS !== "android"}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        showsCompass={false}
        showsBuildings={false}
        pitchEnabled={false}
      >
        {coords && Platform.OS === "android" ? <UserDot coords={coords} /> : null}
        {pin ? (
          // Same pattern as HeyPointMarker: an <Image> child, since the image prop
          // doesn't draw on Apple Maps. Dragging starts after a long press.
          <Marker
            coordinate={pin}
            anchor={{ x: 0.5, y: 1 }}
            draggable
            onDragEnd={handleDragEnd}
            tracksViewChanges={!pinLoaded}
          >
            <Image
              source={PIN.source}
              style={{ width: PIN.width, height: PIN.height }}
              onLoadEnd={() => setPinLoaded(true)}
            />
          </Marker>
        ) : null}
      </MapView>

      <View style={[styles.top, { top: insets.top + spacing.sm }]} pointerEvents="box-none">
        {error ? <LocationErrorCard message={error} /> : <DragDropBanner text="Drag and Drop" />}
      </View>

      {/* Disabled look until the pin exists; handleConfirm ignores taps before then. */}
      <View style={[StyleSheet.absoluteFill, !pin && styles.disabled]} pointerEvents={pin ? "box-none" : "none"}>
        <DomeButton variant="confirm" onPress={handleConfirm} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cyan },
  top: { position: "absolute", left: spacing.lg, right: spacing.lg },
  disabled: { opacity: 0.5 },
});
