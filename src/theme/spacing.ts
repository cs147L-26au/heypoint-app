/** Spacing scale for padding, margin and gap. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48, // large section gaps, e.g. the inventory grid
} as const;

/**
 * Corner radii, measured on the 393 px phone screens in Figma.
 * Source: Component Library (17:54) and the Med-Fi screens.
 */
export const radius = {
  sm: 8, // photos and message boxes inside cards, inventory header
  card: 25, // compose and view cards
  tile: 20, // inventory tiles
  pill: 20, // Reply field, search bar, filter chips
  button: 11, // Delete and Send buttons
  full: 999, // fully rounded shapes, e.g. the Drag and Drop banner
} as const;

export type SpacingName = keyof typeof spacing;
export type RadiusName = keyof typeof radius;
