// TEMPORARY: buttons that call each src/lib/api function against Supabase.
// Dev-only exception to "screens use hooks": this panel calls the API layer directly.
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { useSession } from "../../context/SessionContext";
import * as api from "../../lib/api/heypoints";
import { fetchOtherProfiles, fetchProfiles } from "../../lib/api/profiles";
import { colors, radius, spacing, textStyles } from "../../theme";
import type { HeyPoint } from "../../types/heypoint";
import { Label, Section } from "./DevSection";

type Result = { ok: boolean; text: string } | "running";

/** A spot within ~100 m of the Main Quad. */
function nearStanford() {
  return { lat: 37.4275 + (Math.random() - 0.5) * 0.002, lng: -122.1697 + (Math.random() - 0.5) * 0.002 };
}

function summarize(rows: HeyPoint[]) {
  if (rows.length === 0) return "0 rows";
  const first = rows
    .slice(0, 3)
    .map((r) => `${r.text ?? "(image)"} [${r.id.slice(0, 8)}]`)
    .join(" · ");
  return `${rows.length} row(s): ${first}${rows.length > 3 ? " …" : ""}`;
}

async function pickAndUpload(): Promise<string> {
  const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.6 });
  if (picked.canceled) throw new Error("No image picked");
  return api.uploadImage(picked.assets[0].uri);
}

async function create(senderId: string, recipientId: string) {
  const image_url = await pickAndUpload();
  const text = `Dev test ${new Date().toLocaleTimeString()}`;
  const hp = await api.createHeyPoint({ sender_id: senderId, recipient_id: recipientId, text, image_url, ...nearStanford() });
  return `created ${hp.id.slice(0, 8)} at ${hp.lat.toFixed(5)}, ${hp.lng.toFixed(5)} · image ${hp.image_url}`;
}

type Test = { name: string; run: () => Promise<string> };

/** The tests, run as the signed-in user (me). The database only lets me act as myself. */
const makeTests = (me: string): Test[] => [
  {
    name: "Check my profile",
    run: async () => {
      const [mine] = await fetchProfiles([me]);
      if (!mine) throw new Error("No profile row for me: did 002_auth.sql run?");
      return `username ${mine.username ?? "(not set)"}, display name ${mine.display_name}`;
    },
  },
  { name: "uploadImage (pick a photo)", run: pickAndUpload },
  {
    name: "createHeyPoint (me → first other person)",
    run: async () => {
      const [other] = await fetchOtherProfiles(me);
      if (!other) throw new Error("Nobody else has an account yet: sign up a second test account first");
      return `${await create(me, other.id)} · to ${other.display_name}`;
    },
  },
  { name: "fetchUndiscovered (me)", run: async () => summarize(await api.fetchUndiscovered(me)) },
  { name: "fetchCollected (me)", run: async () => summarize(await api.fetchCollected(me)) },
  { name: "fetchCreated (me)", run: async () => summarize(await api.fetchCreated(me)) },
  {
    name: "collectHeyPoint (newest undiscovered)",
    run: async () => {
      const [newest] = await api.fetchUndiscovered(me);
      if (!newest) throw new Error("Nothing to collect: create one sent to me first");
      const hp = await api.collectHeyPoint(newest.id);
      return `collected ${hp.id.slice(0, 8)} at ${hp.collected_at}`;
    },
  },
  {
    name: "hideHeyPoint (newest sent, as sender)",
    run: async () => {
      const [newest] = await api.fetchCreated(me);
      if (!newest) throw new Error("Nothing to hide: create one first");
      const hp = await api.hideHeyPoint(newest.id, "sender");
      return `hid ${hp.id.slice(0, 8)} for sender (hidden_for_sender = ${hp.hidden_for_sender})`;
    },
  },
  {
    name: "hideHeyPoint (newest collected, as recipient)",
    run: async () => {
      const [newest] = await api.fetchCollected(me);
      if (!newest) throw new Error("Nothing to hide: collect one first");
      const hp = await api.hideHeyPoint(newest.id, "recipient");
      return `hid ${hp.id.slice(0, 8)} for recipient (hidden_for_recipient = ${hp.hidden_for_recipient})`;
    },
  },
];

export function ApiTests() {
  const [results, setResults] = useState<Record<string, Result>>({});
  const { userId, profile } = useSession();
  if (!userId) return null;
  const tests = makeTests(userId);

  const run = async (name: string, fn: () => Promise<string>) => {
    setResults((r) => ({ ...r, [name]: "running" }));
    try {
      const text = await fn();
      setResults((r) => ({ ...r, [name]: { ok: true, text } }));
    } catch (e) {
      const text = e instanceof Error ? e.message : String(e);
      setResults((r) => ({ ...r, [name]: { ok: false, text } }));
    }
  };

  return (
    <Section title="API tests">
      <Label>
        Signed in as {profile?.username ?? "?"} ({userId.slice(0, 8)}). Sign out on the home map to switch accounts.
      </Label>
      {tests.map(({ name, run: fn }) => {
        const result = results[name];
        return (
          <View key={name} style={{ gap: spacing.xs }}>
            <Pressable
              onPress={() => run(name, fn)}
              disabled={result === "running"}
              style={({ pressed }) => ({
                alignSelf: "flex-start",
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm,
                borderRadius: radius.pill,
                backgroundColor: colors.cyan,
                opacity: pressed || result === "running" ? 0.6 : 1,
              })}
            >
              <Text style={textStyles.label}>{name}</Text>
            </Pressable>
            {result ? (
              <Text selectable style={[textStyles.message, { color: result === "running" ? colors.blue : result.ok ? colors.ink : colors.red }]}>
                {result === "running" ? "running…" : `${result.ok ? "✓" : "✗"} ${result.text}`}
              </Text>
            ) : null}
          </View>
        );
      })}
    </Section>
  );
}
