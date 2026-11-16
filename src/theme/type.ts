import type { TextStyle } from 'react-native';

import { colors } from './colors';

/**
 * Typography. Source: Figma "Typography" (17:45).
 * Boldonse ships in a single Regular weight, so never set fontWeight on it:
 * on Android a bold weight makes the custom font fall back to the system font.
 * The font is loaded in a later step under the family name "Boldonse".
 */
export const fonts = {
  display: 'Boldonse', // headings, labels and buttons
} as const;

/** Figma's 7-9 px screen text maps onto this scale. */
export const fontSize = {
  sm: 12,
  md: 14,
  lg: 18,
  xl: 22,
} as const;

const display = (size: number): TextStyle => ({
  fontFamily: fonts.display,
  fontSize: size,
  color: colors.ink,
});

export const textStyles = {
  /** Screen titles, e.g. "Inventory". */
  heading: display(fontSize.xl),
  /** Banners and card titles, e.g. "Drag and Drop". */
  title: display(fontSize.lg),
  /** Button labels, e.g. Send, Delete, Collect. */
  button: display(fontSize.md),
  /** Small labels, e.g. "Send To:", "From:", filter chips. */
  label: display(fontSize.sm),
  /** Message text people write: system font (no fontFamily). */
  message: { fontSize: fontSize.md, color: colors.ink },
} as const satisfies Record<string, TextStyle>;

export type TextStyleName = keyof typeof textStyles;
