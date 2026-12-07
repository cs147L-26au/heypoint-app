import { useRef } from "react";
import { Image, StyleSheet, View } from "react-native";

import { VIEW_CARD_PHOTO } from "../lib/photoSize";

type Props = {
  /** Photo addresses to get ready. */
  urls: string[];
  /** Called once, when every photo has loaded (or failed). */
  onDone: () => void;
};

// Hidden copies of the priority photos, drawn at the view card's photo size behind the loading
// screen. React Native downloads and decodes each one into its image cache, so when a card later shows
// the same photo at the same size it is already there. Render only while the loading screen is up.
export function PhotoWarmup({ urls, onDone }: Props) {
  const settled = useRef(new Set<string>());
  const finished = useRef(false);

  const mark = (url: string) => {
    settled.current.add(url);
    if (!finished.current && settled.current.size >= urls.length) {
      finished.current = true;
      onDone();
    }
  };

  if (urls.length === 0) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {urls.map((url) => (
        <Image
          key={url}
          source={{ uri: url }}
          style={styles.photo}
          resizeMode="cover"
          resizeMethod="resize"
          onLoadEnd={() => mark(url)}
          accessible={false}
        />
      ))}
    </View>
  );
}

// Almost invisible (not fully, in case a platform skips drawing something at zero opacity).
const styles = StyleSheet.create({
  photo: { position: "absolute", top: 0, left: 0, ...VIEW_CARD_PHOTO, opacity: 0.01 },
});
