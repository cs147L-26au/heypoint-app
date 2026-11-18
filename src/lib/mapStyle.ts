import { Platform } from "react-native";
import { PROVIDER_GOOGLE } from "react-native-maps";

import { colors } from "../theme";

// Until the iPhone dev build is installed, iPhones fall back to Apple Maps in Expo Go.
// TODO: after dev build is configured, change the below line to:
// export const MAP_PROVIDER = PROVIDER_GOOGLE;
export const MAP_PROVIDER =
  Platform.OS === "android" ? PROVIDER_GOOGLE : undefined;
