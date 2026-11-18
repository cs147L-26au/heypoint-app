// Lets the user take a photo or choose one from their library, for the compose card.
import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

type Source = "camera" | "library";

const options: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  quality: 0.7, // smaller uploads; still sharp on a phone screen
};

function askSource(): Promise<Source | null> {
  return new Promise((resolve) => {
    Alert.alert("Add Image", undefined, [
      { text: "Take Photo", onPress: () => resolve("camera") },
      { text: "Choose from Library", onPress: () => resolve("library") },
      { text: "Cancel", style: "cancel", onPress: () => resolve(null) },
    ], { cancelable: true, onDismiss: () => resolve(null) });
  });
}

/** Returns the picked image's local URI, or null if the user cancelled or said no. */
export async function pickImage(): Promise<string | null> {
  const source = await askSource();
  if (!source) return null;

  if (source === "camera") {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) {
      Alert.alert("Camera access is off", "Turn on camera access for this app in Settings to take a photo.");
      return null;
    }
  }

  const result =
    source === "camera"
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);

  return result.canceled ? null : (result.assets[0]?.uri ?? null);
}
