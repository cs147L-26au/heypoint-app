# HeyPoint

We're a team of three building HeyPoint, an Expo (React Native, TypeScript) app with Expo Router, Supabase and Google Maps (react-native-maps). Users drop image-and-text posts (HeyPoints) at real locations for a friend, who must walk within 30 m to open and collect them.

## Structure

This repo is the CS 147L starter, so all code lives under src/:

- src/app/ routes (Expo Router). The map is the home screen; no tab bar. Compose, view and delete cards open as transparent modals over the map.
- src/components/ shared UI components
- src/context/ app-wide state (SessionContext: who is signed in)
- src/hooks/ hooks (useLocation, useHeyPoints)
- src/lib/ supabase.ts, api/ (all Supabase calls), geo.ts, mapStyle.ts
- src/theme/ colors.ts, type.ts, spacing.ts (design tokens)
- src/types/ shared TypeScript types
- assets/ at the repo root: markers/, svg/, fonts/

## Team and ownership

- Lisa (A): map and location. Yinlin (B): create flow and friends. Derrick (C): design system and data.
- src/theme/, src/lib/api/, src/types/, src/context/ and supabase/ belong to Derrick.

## Rules

- Screens never call Supabase directly; they use hooks, and hooks call src/lib/api/.
- The signed-in user comes from useSession() (src/context/SessionContext.tsx). There is no CURRENT_USER or test-user switch any more; make test accounts by signing up in the app.
- Database changes go in a new numbered file in supabase/migrations/, run once in the Supabase SQL Editor. Never re-run supabase/schema.sql.
- Use theme constants, never hard-coded colors. Use Pressable, not TouchableOpacity.
- Keep each file under 200 lines. Explain any new package before adding it, and add Expo libraries with npx expo install.
- Don't rewrite app.json or eas.json: course staff update them.

## Figma

File: https://www.figma.com/design/49u0ZFpLDElOPsZznunlT5/Heypoint-Prototype---Med-Fi
Source of truth: the "Med-Fi Prototype" page (129:9952). Its frames and interactions win over any other page.
Link a frame as ...?node-id=163-1900 (colon in the node ID becomes a hyphen).

| What | Node ID |
| Color Schema | 17:44 |
| Typography | 17:45 |
| Component Library | 17:54 |
| Home map with pins | 129:9954 |
| Drag and Drop, pin + Confirm dome | 129:9977, 129:9967 |
| Compose card: empty, recipient, image, text | 163:1900, 163:1901, 163:1902, 163:1903 |
| Map after sending (created pin) | 156:1899 |
| View card (Exit, trash, Collect, Reply) | 156:1903 |
| Map after collecting (smiley pin) | 156:1902 |
| Map after trashing (pin gone) | 163:1904 |
| Inventory grid | 163:1899 |
| Inventory detail | 163:1907 |
| Inventory after deleting | 163:1908 |

## Rules for Figma work

- This is React Native, not web. Figma's reference code is React + Tailwind: translate it to View, Text, Pressable and StyleSheet. Never use div or className.
- Use constants from src/theme/ and src/lib/mapStyle.ts. Never paste hex values into components.
- Figma text is 7-9 px; map it to our type sizes (12, 14, 18, 22).
- Reuse src/components/ before creating anything new.
- Map pins and SVGs come from assets/; don't redraw them in code.
- Trash asks first with ConfirmPopup (Sprint 2, task 6), on the view card and the inventory detail.
