import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useState } from "react";
import { ActivityIndicator, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import NotificationFace from "../../assets/svg/notification-face.svg";
import type { Profile } from "../types/heypoint";
import { colors, radius, spacing, textStyles } from "../theme";
import { FriendAvatar } from "./FriendRow";

type Props = {
  /** Looks up usernames that start with the text. */
  search: (query: string) => Promise<Profile[]>;
  /** Sends a request, or accepts theirs. Throws a readable error. */
  onAdd: (person: Profile) => Promise<void>;
  /** Shows each result's state: already friends, requested, or asked me. */
  statusOf: (id: string) => string | null;
};

const SEARCH_DELAY_MS = 250;

// Figma: the bottom of the friends screen: a search pill and the yellow Add Friend button.
// Matching usernames open above the search bar; pick one, then tap Add Friend.
export function FriendSearch({ search, onAdd, statusOf }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Profile[]>([]);
  /** The text `results` are for, so "no one" doesn't flash while a search is running. */
  const [searchedFor, setSearchedFor] = useState("");
  const [chosen, setChosen] = useState<Profile | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Search a moment after typing stops, and ignore answers to older text.
  useEffect(() => {
    if (chosen || !query.trim()) return setResults([]);
    let active = true;
    const timer = setTimeout(() => {
      search(query)
        .then((r) => {
          if (!active) return;
          setResults(r);
          setSearchedFor(query);
        })
        .catch((e) => active && setError(e instanceof Error ? e.message : String(e)));
    }, SEARCH_DELAY_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, chosen, search]);

  const handleChange = (text: string) => {
    setQuery(text);
    setChosen(null);
    setError(null);
  };

  const choose = (p: Profile) => {
    setChosen(p);
    setQuery(p.username ?? "");
    Keyboard.dismiss();
  };

  // Typing a full username counts as choosing it.
  const target = chosen ?? results.find((p) => p.username === query.trim().toLowerCase()) ?? null;
  const blocked = target ? statusOf(target.id) : null;
  const canAdd = target !== null && (blocked === null || blocked === "Asked you") && !adding;

  const handleAdd = async () => {
    if (!target || !canAdd) return;
    setAdding(true);
    try {
      await onAdd(target);
      handleChange("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setAdding(false);
    }
  };

  return (
    <View style={styles.wrap}>
      {error ? <Text style={[textStyles.message, styles.note]}>{error}</Text> : null}
      {blocked && blocked !== "Asked you" ? (
        <Text style={[textStyles.label, styles.note]}>{blocked === "Friends" ? "Already friends" : "Requested"}</Text>
      ) : null}

      {results.length > 0 && !chosen ? (
        <View style={styles.results} accessibilityRole="menu">
          {results.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => choose(p)}
              accessibilityRole="menuitem"
              style={({ pressed }) => [styles.result, pressed && styles.pressed]}
            >
              <FriendAvatar uri={p.avatar_url} size={28} />
              <Text style={[textStyles.label, styles.flex]} numberOfLines={1}>
                {p.username}
              </Text>
              {statusOf(p.id) ? <Text style={textStyles.label}>{statusOf(p.id)}</Text> : null}
            </Pressable>
          ))}
        </View>
      ) : query.trim() && searchedFor === query && !chosen && !error ? (
        <Text style={[textStyles.label, styles.note]}>No one with that username</Text>
      ) : null}

      <View style={styles.bar}>
        <View style={styles.search}>
          <MaterialIcons name="search" size={22} color={colors.ink} />
          <TextInput
            value={query}
            onChangeText={handleChange}
            onSubmitEditing={() => results.length === 1 && choose(results[0])}
            placeholder="Username"
            placeholderTextColor={colors.placeholder}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Search by username"
            style={[textStyles.message, styles.flex]}
          />
        </View>
        <Pressable
          onPress={handleAdd}
          disabled={!canAdd}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canAdd, busy: adding }}
          style={({ pressed }) => [styles.add, pressed && styles.pressed, !canAdd && styles.disabled]}
        >
          {adding ? <ActivityIndicator color={colors.ink} /> : <Text style={textStyles.label}>Add Friend</Text>}
          {/* The smiley with a plus that sits on the button's top-right corner in Figma. */}
          <View style={styles.badge} pointerEvents="none">
            <NotificationFace width={36} height={36} />
            <MaterialIcons name="add" size={22} color={colors.yellow} style={styles.plus} />
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  results: { borderRadius: radius.sm, backgroundColor: colors.white, overflow: "hidden" },
  result: { flexDirection: "row", alignItems: "center", gap: spacing.sm, padding: spacing.md },
  note: { alignSelf: "center", textAlign: "center" },
  bar: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  search: {
    flex: 1,
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  add: {
    width: 112,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.yellow,
  },
  badge: { position: "absolute", top: -spacing.xl, right: -spacing.sm },
  plus: { position: "absolute", top: -spacing.sm, left: -spacing.sm },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.5 },
});
