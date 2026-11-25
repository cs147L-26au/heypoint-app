// Demo HeyPoints near Stanford, saved to Supabase when the app opens in development so every
// test user has one of each kind: 2 undiscovered, 2 collected and 1 sent. Same posts as the old
// mock data (src/lib/mockHeyPoints.ts), from the current user's point of view.
//
// IDs are fixed per user, so opening the app again never makes duplicates, and a demo
// HeyPoint you collect or trash stays that way (existing rows are never overwritten).
import type { HeyPoint } from "../types/heypoint";
import { CURRENT_USER, OTHER_USERS } from "./testUsers";

/** A full row, since demo HeyPoints set their own id, dates and collected state. */
export type DemoHeyPoint = Omit<HeyPoint, "image_url"> & {
  /** Uploaded once to the heypoint-media bucket under seed/ (from assets/mock/). */
  image: "bookshelf" | "cat" | null;
};

// e.g. 5eed0000-0001-4000-8000-18bce60e6957 for Derrick's first demo HeyPoint.
const demoId = (userId: string, n: number) => `5eed0000-000${n}-4000-8000-${userId.slice(-12)}`;

/** The current user's demo HeyPoints. */
export function demoHeyPoints(): DemoHeyPoint[] {
  const me = CURRENT_USER.id;
  const [friendA, friendB] = OTHER_USERS.map((u) => u.id);
  const base = { hidden_for_sender: false, hidden_for_recipient: false, reply_to_id: null };

  return [
    // 2 undiscovered, sent to me
    {
      ...base,
      id: demoId(me, 1),
      sender_id: friendA,
      recipient_id: me,
      lat: 37.4291,
      lng: -122.1671, // Lathrop Library
      text: "Studying at Lathrop",
      image: "bookshelf",
      created_at: "2026-11-14T18:20:00Z",
      collected_at: null,
    },
    {
      ...base,
      id: demoId(me, 2),
      sender_id: friendB,
      recipient_id: me,
      lat: 37.4275,
      lng: -122.1697, // Main Quad
      text: "Look at this squirrel I saw over here",
      image: "cat",
      created_at: "2026-11-15T09:05:00Z",
      collected_at: null,
    },
    // 2 I collected
    {
      ...base,
      id: demoId(me, 3),
      sender_id: friendA,
      recipient_id: me,
      lat: 37.4243,
      lng: -122.171, // Tresidder Union
      text: "Me when I hear there's matcha",
      image: "cat",
      created_at: "2026-11-10T15:40:00Z",
      collected_at: "2026-11-11T12:02:00Z",
    },
    {
      ...base,
      id: demoId(me, 4),
      sender_id: friendB,
      recipient_id: me,
      lat: 37.4277,
      lng: -122.1663, // Hoover Tower
      text: "Missing you!",
      image: "bookshelf",
      created_at: "2026-11-08T20:15:00Z",
      collected_at: "2026-11-09T08:30:00Z",
    },
    // 1 I sent
    {
      ...base,
      id: demoId(me, 5),
      sender_id: me,
      recipient_id: friendA,
      lat: 37.4295,
      lng: -122.1694, // The Oval
      text: "Picnic spot for Friday",
      image: "bookshelf",
      created_at: "2026-11-15T11:45:00Z",
      collected_at: null,
    },
  ];
}
