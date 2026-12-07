// Markers that should pop up out of their spot on the map (see HeyPointMarker), played once:
//  - a just-collected HeyPoint (known by id): its new smiley marker;
//  - the next HeyPoint I send: its id only exists after the server replies, so the sender arms
//    the next created marker to mount for an id the map has never drawn before. Markers drawn
//    earlier (app start, reloads, remounts) are remembered in `seenCreated` and never pop.
const ids = new Set<string>();
const seenCreated = new Set<string>();
let nextCreated = false;

export const markPopIn = (id: string) => void ids.add(id);
/** Forget it (e.g. the collect failed and the marker never shows). */
export const clearPopIn = (id: string) => void ids.delete(id);
export const armNextCreated = () => void (nextCreated = true);
export const clearNextCreated = () => void (nextCreated = false);

/** True once for a marked id, or for the first "created" marker after armNextCreated(). */
export function consumePopIn(id: string, type: string): boolean {
  if (ids.delete(id)) return true;
  if (type !== "created") return false;
  const isNew = !seenCreated.has(id);
  seenCreated.add(id);
  if (isNew && nextCreated) {
    nextCreated = false;
    return true;
  }
  return false;
}
