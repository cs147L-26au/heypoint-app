// Test users until login lands. IDs are the rows seeded by supabase/schema.sql.
// To act as someone else, change CURRENT_USER_KEY and reload the app.
import type { Profile } from "../types/heypoint";

type TestUser = Pick<Profile, "id" | "display_name">;

export const TEST_USERS = {
  derrick: { id: "8c8e0a76-2fc8-4d25-abda-18bce60e6957", display_name: "Derrick" },
  lisa: { id: "b9cefc85-4634-4e6c-b73d-b5d9ea9bd59c", display_name: "Lisa" },
  yinlin: { id: "b8d237b7-6b63-431b-aa61-37f97be582fa", display_name: "Yinlin" },
} as const satisfies Record<string, TestUser>;

export type TestUserKey = keyof typeof TEST_USERS;

/** Who the app is signed in as. Change this to test as Lisa or Yinlin. */
export const CURRENT_USER_KEY: TestUserKey = "derrick";

export const CURRENT_USER: TestUser = TEST_USERS[CURRENT_USER_KEY];

/** Everyone except the current user, e.g. for picking a recipient. */
export const OTHER_USERS: TestUser[] = Object.values(TEST_USERS).filter((u) => u.id !== CURRENT_USER.id);
