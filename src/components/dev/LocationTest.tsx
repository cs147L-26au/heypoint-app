// TEMPORARY: live readout of useLocation(). Delete with the dev screen.
import { Linking, Pressable, Text, View } from "react-native";

import { useLocation } from "../../hooks/useLocation";
import { colors, radius, spacing, textStyles } from "../../theme";
import { Label, Section } from "./DevSection";

function Row({ name, value }: { name: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", gap: spacing.md }}>
      <Text style={[textStyles.label, { width: 96 }]}>{name}</Text>
      <Text selectable style={[textStyles.message, { flex: 1 }]}>
        {value}
      </Text>
    </View>
  );
}

export function LocationTest() {
  const { coords, heading, permissionStatus, error } = useLocation();

  return (
    <Section title="Location">
      <Row name="permission" value={permissionStatus} />
      <Row name="latitude" value={coords ? coords.latitude.toFixed(6) : "waiting for fix…"} />
      <Row name="longitude" value={coords ? coords.longitude.toFixed(6) : "waiting for fix…"} />
      <Row
        name="accuracy"
        value={coords?.accuracy != null ? `${coords.accuracy.toFixed(1)} m` : "–"}
      />
      <Row name="heading" value={heading != null ? `${heading.toFixed(0)}°` : "null"} />
      <Row name="error" value={error ?? "none"} />

      {permissionStatus === "denied" ? (
        <View style={{ gap: spacing.sm }}>
          <Label>Location is blocked. Turn it on for HeyPoint in Settings.</Label>
          <Pressable
            onPress={() => Linking.openSettings()}
            style={({ pressed }) => ({
              alignSelf: "flex-start",
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              borderRadius: radius.pill,
              backgroundColor: colors.cyan,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Text style={textStyles.label}>Open Settings</Text>
          </Pressable>
        </View>
      ) : null}
    </Section>
  );
}
