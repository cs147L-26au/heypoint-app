import * as Location from "expo-location";
import { useEffect, useState } from "react";

export type LocationCoords = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
};

export type PermissionStatus = "undetermined" | "granted" | "denied";

export type UseLocationResult = {
  /** null until the first fix arrives. */
  coords: LocationCoords | null;
  /** Cached position (maybe stale) for centering the map before the first fix; not for distances. */
  lastKnown: { latitude: number; longitude: number } | null;
  /** Degrees from north; null when unknown (often the case when standing still). */
  heading: number | null;
  permissionStatus: PermissionStatus;
  /** Readable message: services off, permission denied or a watch failure. */
  error: string | null;
};

function messageOf(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/**
 * Watches the device's foreground location. Asks for foreground permission
 * only, never background.
 */
export function useLocation(): UseLocationResult {
  const [coords, setCoords] = useState<LocationCoords | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [lastKnown, setLastKnown] = useState<{ latitude: number; longitude: number } | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>("undetermined");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let subscription: Location.LocationSubscription | null = null;

    async function start() {
      try {
        const servicesOn = await Location.hasServicesEnabledAsync();
        if (!active) return;
        if (!servicesOn) {
          setError("Location services are turned off. Turn them on in your device settings.");
          return;
        }

        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!active) return;
        if (status !== Location.PermissionStatus.GRANTED) {
          setPermissionStatus("denied");
          setError("Location permission was denied. HeyPoint needs it to find points near you.");
          return;
        }
        setPermissionStatus("granted");

        // Cached position, available right away: only for centering the map before the first
        // fix. Kept out of `coords` because it can be stale (unlock checks must not use it).
        const cached = await Location.getLastKnownPositionAsync().catch(() => null);
        if (!active) return;
        if (cached) setLastKnown(cached.coords);

        const sub = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Balanced, distanceInterval: 5 },
          (position) => {
            if (!active) return;
            const { latitude, longitude, accuracy, heading: h } = position.coords;
            setCoords({ latitude, longitude, accuracy });
            // Some platforms report a negative heading when it is unknown.
            setHeading(h != null && h >= 0 ? h : null);
            setError(null);
          },
        );
        if (active) subscription = sub;
        else sub.remove();
      } catch (e) {
        if (active) setError(`Could not read your location: ${messageOf(e)}`);
      }
    }

    start();

    return () => {
      active = false;
      subscription?.remove();
    };
  }, []);

  return { coords, lastKnown, heading, permissionStatus, error };
}
