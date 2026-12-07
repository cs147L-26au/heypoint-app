// The phone's cached position, for ordering things by distance at launch before the map has a GPS fix.
// Never asks for permission and never waits for GPS: null if it isn't granted or nothing is cached.
import * as Location from "expo-location";

import type { LatLng } from "./geo";

export async function lastKnownPosition(): Promise<LatLng | null> {
  try {
    const { granted } = await Location.getForegroundPermissionsAsync();
    if (!granted) return null;
    const last = await Location.getLastKnownPositionAsync();
    return last ? { latitude: last.coords.latitude, longitude: last.coords.longitude } : null;
  } catch {
    return null;
  }
}
