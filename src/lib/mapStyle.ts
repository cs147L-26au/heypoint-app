import { Platform } from "react-native";
import { PROVIDER_GOOGLE } from "react-native-maps";

// Until the iPhone dev build is installed, iPhones fall back to Apple Maps in Expo Go.
// TODO: after dev build is configured, change the below line to:
// export const MAP_PROVIDER = PROVIDER_GOOGLE;
export const MAP_PROVIDER =
  Platform.OS === "android" ? PROVIDER_GOOGLE : undefined;

export const heypointMapStyle = [
  { elementType: "labels", stylers: [{ visibility: "off" }] },
  {
    featureType: "road",
    elementType: "labels",
    stylers: [{ visibility: "on" }],
  },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { elementType: "geometry", stylers: [{ color: "#7FD6B8" }] },
  {
    featureType: "poi.park",
    stylers: [{ visibility: "on" }, { color: "#4CC28F" }],
  },
  { featureType: "water", stylers: [{ color: "#007FD2" }] },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#FFF0CB" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#FF8A00" }],
  },
];
