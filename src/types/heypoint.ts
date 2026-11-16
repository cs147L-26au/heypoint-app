// Shared data types. These match the tables in supabase/schema.sql column for column.

/** ISO 8601 timestamp string, as Supabase returns it. */
export type Timestamp = string;

export type Profile = {
  id: string;
  display_name: string;
  created_at: Timestamp;
};

export type FriendshipStatus = "pending" | "accepted";

/** One row per direction: user_id asked friend_id. */
export type Friendship = {
  user_id: string;
  friend_id: string;
  status: FriendshipStatus;
  created_at: Timestamp;
};

export type HeyPoint = {
  id: string;
  sender_id: string;
  recipient_id: string;
  lat: number;
  lng: number;
  /** At least one of text and image_url is set. */
  text: string | null;
  image_url: string | null;
  created_at: Timestamp;
  /** null = undiscovered; set when the recipient collects it. */
  collected_at: Timestamp | null;
  hidden_for_sender: boolean;
  hidden_for_recipient: boolean;
};

/** What the app sends to create a HeyPoint; the database fills in the rest. */
export type NewHeyPoint = Pick<HeyPoint, "sender_id" | "recipient_id" | "lat" | "lng" | "text" | "image_url">;

/** Which side of a HeyPoint the current user is on, for hiding it. */
export type HeyPointRole = "sender" | "recipient";

/** The three lists the app shows, from the current user's point of view. */
export type HeyPointList = "undiscovered" | "collected" | "created";

/** What useHeyPoints returns (Sprint 2). useMockHeyPoints returns the same shape. */
export type UseHeyPointsResult = {
  /** Sent to me, not collected yet (pins on the map). */
  undiscovered: HeyPoint[];
  /** Sent to me and collected (my inventory). */
  collected: HeyPoint[];
  /** Sent by me. */
  created: HeyPoint[];
  collectHeyPoint: (id: string) => Promise<void>;
  /** Removes it from that list for me only; the other person still has it. */
  deleteHeyPoint: (id: string, list: HeyPointList) => Promise<void>;
  createHeyPoint: (input: NewHeyPoint) => Promise<HeyPoint>;
};
