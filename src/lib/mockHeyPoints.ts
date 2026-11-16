// Mock HeyPoints near Stanford, for building screens before the API is wired up.
// The current user is Derrick. IDs are placeholders, not real Supabase rows.
import type { HeyPoint } from "../types/heypoint";

export const MOCK_USER_IDS = {
  lisa: "mock-lisa",
  yinlin: "mock-yinlin",
  derrick: "mock-derrick",
} as const;

export const MOCK_CURRENT_USER_ID = MOCK_USER_IDS.derrick;

const { lisa, yinlin, derrick } = MOCK_USER_IDS;

const base = { hidden_for_sender: false, hidden_for_recipient: false };

export const mockHeyPoints: HeyPoint[] = [
  // 2 undiscovered, sent to the current user
  {
    ...base,
    id: "mock-hp-1",
    sender_id: lisa,
    recipient_id: derrick,
    lat: 37.4291,
    lng: -122.1671, // Lathrop Library
    text: "Studying at Lathrop",
    image_url: null,
    created_at: "2026-11-14T18:20:00Z",
    collected_at: null,
  },
  {
    ...base,
    id: "mock-hp-2",
    sender_id: yinlin,
    recipient_id: derrick,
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
    sender_id: lisa,
    recipient_id: derrick,
    lat: 37.4243,
    lng: -122.171, // Tresidder Union
    text: "Me when I hear there's matcha",
    image_url: null,
    created_at: "2026-11-10T15:40:00Z",
    collected_at: "2026-11-11T12:02:00Z",
  },
  {
    ...base,
    id: "mock-hp-4",
    sender_id: yinlin,
    recipient_id: derrick,
    lat: 37.4277,
    lng: -122.1663, // Hoover Tower
    text: "Missing you!",
    image_url: null,
    created_at: "2026-11-08T20:15:00Z",
    collected_at: "2026-11-09T08:30:00Z",
  },
  // 1 the current user created
  {
    ...base,
    id: "mock-hp-5",
    sender_id: derrick,
    recipient_id: lisa,
    lat: 37.4295,
    lng: -122.1694, // The Oval
    text: "Picnic spot for Friday",
    image_url: null,
    created_at: "2026-11-15T11:45:00Z",
    collected_at: null,
  },
];
