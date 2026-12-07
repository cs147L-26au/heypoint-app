// Lets the user take a photo or choose one from their library, for the compose card.
import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

type Source = "camera" | "library";

const options: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  quality: 0.5, // smaller uploads, so photos load faster; still sharp at the card's size
  // The image data itself, for uploading. Reading the cropped file back with fetch() can
  // fail and return "File not found" text instead of the photo.
  base64: true,
};

export type PickedImage = {
  /** Local URI, for showing the photo. */
  uri: string;
  /** The photo's data, for uploading. */
  base64: string;
  mimeType: string;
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

/** Returns the picked image, or null if the user cancelled or said no. */
export async function pickImage(): Promise<PickedImage | null> {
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

  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset?.base64) return null;
  return { uri: asset.uri, base64: asset.base64, mimeType: asset.mimeType ?? "image/jpeg" };
}
