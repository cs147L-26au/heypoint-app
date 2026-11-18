// Development only: saves the demo HeyPoints (src/lib/demoHeyPoints.ts) to Supabase.
// Works with the dev anon policies in supabase/schema.sql; remove it when login lands.
import type { DemoHeyPoint } from "../demoHeyPoints";
import { MEDIA_BUCKET, supabase } from "../supabase";

const imageUrl = (image: DemoHeyPoint["image"]) =>
  image ? supabase.storage.from(MEDIA_BUCKET).getPublicUrl(`seed/${image}.png`).data.publicUrl : null;

/** Inserts any demo HeyPoints that aren't there yet. Rows that exist are left alone. */
export async function seedDemoHeyPoints(rows: DemoHeyPoint[]): Promise<void> {
  const records = rows.map(({ image, ...row }) => ({ ...row, image_url: imageUrl(image) }));
  const { error } = await supabase
    .from("heypoints")
    .upsert(records, { onConflict: "id", ignoreDuplicates: true });
  if (error) throw new Error(`Couldn't add the demo HeyPoints: ${error.message}`);
}
