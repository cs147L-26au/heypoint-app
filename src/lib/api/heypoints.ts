// All Supabase calls for HeyPoints. Hooks call these; screens never do (see CLAUDE.md).
// Every function throws an Error with a readable message when something fails.
import type { HeyPoint, HeyPointRole, NewHeyPoint } from "../../types/heypoint";
import { MEDIA_BUCKET, supabase } from "../supabase";

function fail(action: string, error: { message: string } | null | undefined): never {
  throw new Error(`Couldn't ${action}: ${error?.message ?? "unknown error"}`);
}

const contentTypes: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  heic: "image/heic",
  webp: "image/webp",
};

const newPath = (ext: string) => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

async function uploadBytes(path: string, body: ArrayBuffer, contentType: string): Promise<string> {
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, body, { contentType });
  if (error) fail("upload the image", error);
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Uploads a local image (e.g. from the image picker) and returns its public URL. */
export async function uploadImage(localUri: string): Promise<string> {
  const ext = localUri.split("?")[0].split(".").pop()?.toLowerCase() ?? "jpg";
  const contentType = contentTypes[ext] ?? "image/jpeg";

  let body: ArrayBuffer;
  try {
    const res = await fetch(localUri);
    // A missing file can come back as a short "File not found" text body instead of an error.
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || type.startsWith("text/")) throw new Error(`the file couldn't be opened (${res.status})`);
    body = await res.arrayBuffer();
  } catch (e) {
    fail("read the image file", e instanceof Error ? e : null);
  }

  return uploadBytes(newPath(contentTypes[ext] ? ext : "jpg"), body, contentType);
}

/** Uploads image data (base64, e.g. the image picker's `base64`) and returns its public URL. */
export async function uploadImageData(base64: string, contentType = "image/jpeg"): Promise<string> {
  const ext = Object.keys(contentTypes).find((k) => contentTypes[k] === contentType) ?? "jpg";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return uploadBytes(newPath(ext), bytes.buffer, contentType);
}

export async function createHeyPoint(input: NewHeyPoint): Promise<HeyPoint> {
  if (!input.text && !input.image_url) {
    throw new Error("Couldn't create the HeyPoint: add some text or an image");
  }
  const { data, error } = await supabase.from("heypoints").insert(input).select().single();
  if (error) fail("create the HeyPoint", error);
  return data as HeyPoint;
}

/** HeyPoints sent to this user that they haven't collected yet. */
export async function fetchUndiscovered(userId: string): Promise<HeyPoint[]> {
  const { data, error } = await supabase
    .from("heypoints")
    .select()
    .eq("recipient_id", userId)
    .is("collected_at", null)
    .eq("hidden_for_recipient", false)
    .order("created_at", { ascending: false });
  if (error) fail("load undiscovered HeyPoints", error);
  return data as HeyPoint[];
}

/** HeyPoints this user has collected (their inventory). */
export async function fetchCollected(userId: string): Promise<HeyPoint[]> {
  const { data, error } = await supabase
    .from("heypoints")
    .select()
    .eq("recipient_id", userId)
    .not("collected_at", "is", null)
    .eq("hidden_for_recipient", false)
    .order("collected_at", { ascending: false });
  if (error) fail("load collected HeyPoints", error);
  return data as HeyPoint[];
}

/** HeyPoints this user sent. */
export async function fetchCreated(userId: string): Promise<HeyPoint[]> {
  const { data, error } = await supabase
    .from("heypoints")
    .select()
    .eq("sender_id", userId)
    .eq("hidden_for_sender", false)
    .order("created_at", { ascending: false });
  if (error) fail("load sent HeyPoints", error);
  return data as HeyPoint[];
}

/** Marks a HeyPoint as collected. The 30 m distance check happens before calling this. */
export async function collectHeyPoint(id: string): Promise<HeyPoint> {
  const { data, error } = await supabase
    .from("heypoints")
    .update({ collected_at: new Date().toISOString() })
    .eq("id", id)
    .is("collected_at", null)
    .select()
    .maybeSingle();
  if (error) fail("collect the HeyPoint", error);
  if (!data) throw new Error("Couldn't collect the HeyPoint: it doesn't exist or was already collected");
  return data as HeyPoint;
}

/** Hides a HeyPoint for one side only; the other person still sees it. */
export async function hideHeyPoint(id: string, role: HeyPointRole): Promise<HeyPoint> {
  const column = role === "sender" ? "hidden_for_sender" : "hidden_for_recipient";
  const { data, error } = await supabase
    .from("heypoints")
    .update({ [column]: true })
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) fail("hide the HeyPoint", error);
  if (!data) throw new Error("Couldn't hide the HeyPoint: it doesn't exist");
  return data as HeyPoint;
}

/** What the sender can change after sending (Yinlin's task 11). */
export type HeyPointEdits = Partial<Pick<HeyPoint, "text" | "image_url" | "lat" | "lng">>;

/** Saves new text, photo or location for a HeyPoint I sent. Only works until the recipient collects it. */
export async function updateHeyPoint(id: string, changes: HeyPointEdits): Promise<HeyPoint> {
  const { data, error } = await supabase
    .from("heypoints")
    .update(changes)
    .eq("id", id)
    .is("collected_at", null)
    .select()
    .maybeSingle();
  if (error) fail("save your changes", error);
  // No row back: it was collected (or trashed) meanwhile.
  if (!data) throw new Error("Already collected, can't edit");
  return data as HeyPoint;
}

/** Stamps "I've opened the replies" on my side of a HeyPoint (database clock, either side). */
export async function markRepliesRead(id: string): Promise<void> {
  const { error } = await supabase.rpc("mark_replies_read", { hp_id: id });
  if (error) fail("mark the replies as read", error);
}
