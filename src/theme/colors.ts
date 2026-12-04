/**
 * HeyPoint color palette.
 *
 * From the Figma Color Schema frame (17:44):
 *   cyan, blue, cream, pink, pinkDeep, red, orange
 *
 * Added from the Med-Fi screens (129:9952), not yet in the Color Schema frame
 * (add these to Figma later):
 *   yellow, pinkBorder, yellowBorder, ink, placeholder, white, textMuted
 *
 * Icons use ink. Collect uses the same yellow and yellowBorder as Send
 * (Figma's #FAB200 Collect border is treated as an inconsistency).
 */
export const colors = {
  cyan: '#00BAD1', // cards, tabs, banners, inventory background
  blue: '#007FD2',
  cream: '#FFF0CB', // "Drag and Drop" banner text
  pink: '#E50054', // Delete button, trash button
  pinkDeep: '#C3004B',
  yellow: '#FFB500', // Send and Collect buttons
  red: '#F30000',
  orange: '#FF8A00',
  pinkBorder: '#AA0707', // Delete button border
  yellowBorder: '#D3990B', // Send and Collect button borders
  ink: '#000000', // text, icons, card outlines
  placeholder: '#D9D9D9', // empty inventory tile
  white: '#FFFFFF', // input boxes, Reply field, chips
  textMuted: '#666666', // gray age and Reply / Delete links on reply cards (Figma 605:7626)
} as const;

export type ColorName = keyof typeof colors;
