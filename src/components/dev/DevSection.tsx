// TEMPORARY helpers for the dev screen (src/app/dev.tsx). Delete with it.
import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { fontSize, spacing, textStyles } from "../../theme";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: spacing.md }}>
      <Text style={textStyles.heading}>{title}</Text>
      {children}
    </View>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={[textStyles.message, { fontSize: fontSize.sm }]}>{children}</Text>;
}

export const wrap = { flexDirection: "row", flexWrap: "wrap", gap: spacing.lg } as const;
