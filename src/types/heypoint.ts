// Shared data types. These match the tables in supabase/schema.sql column for column.

/** ISO 8601 timestamp string, as Supabase returns it. */
export type Timestamp = string;

export type Profile = {
  /** Same as the user's Supabase Auth id. */
  id: string;
  /** Shown on cards ("From: name"). Set to the username on profile setup. */
  display_name: string;
  /** Lowercase letters, numbers and underscores, 3-20 long. null until profile setup. */
  username: string | null;
  avatar_url: string | null;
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
  /** The HeyPoint this one answers, if it's a reply (stretch goal). */
  reply_to_id: string | null;
  /** Newest reply in this HeyPoint's thread, and who wrote it (007_reply_unread.sql). null: no replies. */
  last_reply_at: Timestamp | null;
  last_reply_by: string | null;
  /** When the sender / the recipient last opened the thread. null: never. */
  sender_replies_read_at: Timestamp | null;
  recipient_replies_read_at: Timestamp | null;
};

/** One comment in a HeyPoint's thread (supabase/migrations/006_replies.sql). */
export type Reply = {
  id: string;
  heypoint_id: string;
  /** null for a top-level reply; otherwise the top-level reply this one answers (one level only). */
  parent_id: string | null;
  author_id: string;
  text: string;
  created_at: Timestamp;
};

/** What the app sends to create a HeyPoint; the database fills in the rest. */
export type NewHeyPoint = Pick<HeyPoint, "sender_id" | "recipient_id" | "lat" | "lng" | "text" | "image_url">;

/** Which side of a HeyPoint the current user is on, for hiding it. */
export type HeyPointRole = "sender" | "recipient";

/** The three lists the app shows, from the current user's point of view. */
export type HeyPointList = "undiscovered" | "collected" | "created";

/** The lists and actions useHeyPoints returns (src/context/HeyPointsContext.tsx adds more). */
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
  /** I opened the thread: clears the unread-reply bubble on this HeyPoint for me. */
  markRepliesRead: (id: string) => Promise<void>;
};
