// Mock HeyPoints near Stanford, for building screens before the API is wired up.
// People are the real test users from src/lib/testUsers.ts, seen from CURRENT_USER's side,
// so mock and Supabase data agree on who "me" is. HeyPoint IDs are still placeholders.
import { Image } from "react-native";

import type { HeyPoint } from "../types/heypoint";
import { CURRENT_USER, OTHER_USERS, TEST_USERS } from "./testUsers";

/** Display name for a user ID (any test user), e.g. for "From: name". */
export function mockUserName(id: string): string {
  return (
    Object.values(TEST_USERS).find((u) => u.id === id)?.display_name ??
    "Someone"
  );
}

// With CURRENT_USER = Derrick: friendA is Lisa and friendB is Yinlin.
const me = CURRENT_USER.id;
const [friendA, friendB] = OTHER_USERS.map((u) => u.id);

// The two photos from the Figma frames, as local image URIs.
const photo = (source: number) => Image.resolveAssetSource(source)?.uri ?? null;
const bookshelf = photo(require("../../assets/mock/bookshelf.png"));
const cat = photo(require("../../assets/mock/cat.png"));

const base = { hidden_for_sender: false, hidden_for_recipient: false, reply_to_id: null };

export const mockHeyPoints: HeyPoint[] = [
  // 2 undiscovered, sent to the current user
  {
    ...base,
    id: "mock-hp-1",
    sender_id: friendA,
    recipient_id: me,
    lat: 37.4291,
    lng: -122.1671, // Lathrop Library
    text: "Studying at Lathrop",
    image_url: bookshelf,
    created_at: "2026-11-14T18:20:00Z",
    collected_at: null,
  },
  {
    ...base,
    id: "mock-hp-2",
    sender_id: friendB,
    recipient_id: me,
    lat: 37.4275,
    lng: -122.1697, // Main Quad
    text: "Look at this squirrel I saw over here",
    image_url: null,
    created_at: "2026-11-15T09:05:00Z",
    collected_at: null,
  },
  // 2 the current user collected
  {
    ...base,
    id: "mock-hp-3",
    sender_id: friendA,
    recipient_id: me,
    lat: 37.4243,
    lng: -122.171, // Tresidder Union
    text: "Me when I hear there's matcha",
    image_url: cat,
    created_at: "2026-11-10T15:40:00Z",
    collected_at: "2026-11-11T12:02:00Z",
  },
  {
    ...base,
    id: "mock-hp-4",
    sender_id: friendB,
    recipient_id: me,
    lat: 37.4277,
    lng: -122.1663, // Hoover Tower
    text: "Missing you!",
    image_url: bookshelf,
    created_at: "2026-11-08T20:15:00Z",
    collected_at: "2026-11-09T08:30:00Z",
  },
  // 1 the current user created
  {
    ...base,
    id: "mock-hp-5",
    sender_id: me,
    recipient_id: friendA,
    lat: 37.4295,
    lng: -122.1694, // The Oval
    text: "Picnic spot for Friday",
    image_url: null,
    created_at: "2026-11-15T11:45:00Z",
    collected_at: null,
  },
];
