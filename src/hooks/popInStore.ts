// HeyPoints that were just collected: their new smiley marker pops up out of its spot on the map
// (see HeyPointMarker). The marker takes its id out when it mounts, so it only plays once.
const ids = new Set<string>();

export const markPopIn = (id: string) => void ids.add(id);
/** Forget it (e.g. the collect failed and the marker never shows). */
export const clearPopIn = (id: string) => void ids.delete(id);
/** True once if the id was marked. */
export const consumePopIn = (id: string) => ids.delete(id);
