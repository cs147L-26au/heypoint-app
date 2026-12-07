// The photo box on the view card (map pins and HeyPoints you sent). Shared by the card and by the
// loading screen's warm-up images: React Native caches a decoded photo by size, so warming it at
// the same size and fit as the card is what lets the card show it straight away.
export const VIEW_CARD_PHOTO = { width: 204, height: 104 } as const;
