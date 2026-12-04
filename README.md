# HeyPoint

HeyPoint is a mobile app prototype where you drop an image-and-text post (a **HeyPoint**) at a real
place for a friend. Your friend sees a pin on the map, has to walk within **30 m** of it to open
and collect it, and can then reply to you in a thread on the card.

It is a class prototype (CS 147L) built with Expo (React Native, TypeScript), Expo Router,
Supabase and Google Maps. This README is for anyone who wants to run it and try it out.

- [1. Set up the prototype for testing](#1-set-up-the-prototype-for-testing)
- [2. Context for the prototype](#2-context-for-the-prototype)
- [3. Limitations](#3-limitations)
- [4. Accessibility considerations and limitations](#4-accessibility-considerations-and-limitations)
- [5. Project layout and checks](#5-project-layout-and-checks)

## 1. Set up the prototype for testing

You need **two accounts** to see the whole experience (one sender, one recipient), ideally on two
phones.

### What you need

- **Node.js 22.23.3** (see `.nvmrc`) and npm.
- A phone with **Expo Go for SDK 58** installed, on the same network as your computer.
  (A development build also works; see [Other ways to run it](#other-ways-to-run-it).)
- A free **Supabase** project.
- A **Google Maps API key**.

### Step 1: Install

```sh
git clone https://github.com/cs147L-26au/heypoint-app.git
cd heypoint-app
npm install
```

### Step 2: Create the Supabase backend

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**. Paste in and run each file below, **one at a time, in this
   order**:
   1. `supabase/schema.sql`: tables and the public `heypoint-media` photo bucket.
   2. `supabase/migrations/002_auth.sql`: sign-in, row-level security and live updates.
   3. `supabase/migrations/004_friends_only.sql`: HeyPoints can only go to accepted friends.
   4. `supabase/migrations/005_edit_location.sql`: lets a sender move a HeyPoint before it's collected.
   5. `supabase/migrations/006_replies.sql`: reply threads.
   6. `supabase/migrations/007_reply_unread.sql`: unread-reply bubbles.

   There is no `003`; the numbering skips it. Run each file once. Never re-run `schema.sql`
   after `002_auth.sql` has been applied.

3. **Authentication → Providers → Email**: for quick testing, turn **off "Confirm email"**.
   If it stays on, new accounts can't sign in until they click the link in a confirmation email.
4. Under **Project Settings → API**, copy the **Project URL** and the **anon public key**.

### Step 3: Add your keys

Create a file named `.env` in the project root (it is git-ignored, so it won't be committed):

```sh
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
GOOGLE_MAPS_API_KEY=your-google-maps-key
```

The app stops at launch with a "Missing Supabase config" message if the first two are missing.
After editing `.env`, restart Expo with a cleared cache (`npx expo start -c --go`).

### Step 4: Run it

```sh
npm start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS). If your network blocks local
connections, use `npm run start:tunnel`.

On a computer with a simulator or emulator you can run `npm run ios` or `npm run android`.

### Step 5: Try the full flow

1. On phone A, sign up (email and password), allow location, choose a username.
2. On phone B, do the same with a different email.
3. On the profile and friends screen, have A add B by username, and B accept.
4. On A, tap the dome button (**Add HeyPoint**) at the bottom of the map, pick a spot, tap the dome again (**Confirm HeyPoint**), choose B, add a photo and/or text, and send.
5. On B, a pin appears on the map. **You must be within 30 m of the pin to collect it**, so
   for a quick test, drop the HeyPoint where B is standing (the placement screen starts at A's
   own location, so test with both phones in the same place).
6. B taps the pin, then **Collect**. Open the card, tap **Show replies**, type a reply and tap the arrow.
7. A sees a speech bubble on the pin until A opens the thread.

### Other ways to run it

- **Development build** (needed for iPhone to use Google Maps instead of Apple Maps, and for native
  changes): configured by the course staff. Use `npm run start:dev` after installing the build.
  Build commands are in `eas.json`'s profiles (`development`, `preview`).
- **Type check:** `npm run typecheck`.

## 2. Context

HeyPoint is for the moments _between_ meeting up. Friends and housemates share
the same places (a library, a quad, a favorite corner of the neighborhood) but rarely have matching
schedules. They open HeyPoint on their phones, on the go and often while out in those places, to leave
something for each other or to find what a friend left behind. Because a HeyPoint is pinned to a real
location, the place itself brings the memory back, and the friend has to walk there to open it.

### Task 1: Leave a HeyPoint to preserve a memory

**Steps**

1. **Start on the home map.** The map shows where you are, the **Add HeyPoint** dome at the bottom, and small
   shortcuts for your profile and the inventory.
2. **Tap the Add HeyPoint dome.** The "Drag and Drop" banner appears at the top and the dome becomes
   **Confirm HeyPoint**.
3. **Drag the map so the pin sits on the spot you want**, then tap **Confirm HeyPoint**. The place screen starts at your own location.
4. **Choose who gets it.** A blank compose card opens over the map. Type a friend's name in the **Send To:**
   tab and pick them from the list (only accepted friends can be chosen).

5. **Attach an image.** Tap **Add Image** and choose a photo from your library.

6. **Add text.** Tap **Add Text** and write a message. At least an image or text is needed.

7. **Tap Send.** The card closes, a "HeyPoint sent" message appears, and your new pin shows on the map.

### Task 2: Connect asynchronously with a friend

**Steps**

1. **Find an unread HeyPoint on the map.** HeyPoints sent to you appear as pins. Open it by walking toward it.

2. **Tap the pin.** A small popup shows how far away it is. Once you are within 30 m, the button becomes
   **Open**.

3. **View the HeyPoint.** The card shows the image, who it's from, and the message, with **Exit** and
   the trash button, and **Collect** on the message.

4. **Tap Collect.** The pin turns into a smiley pin on the map and the HeyPoint is saved to your inventory.

5. **Send a reply.** Tap the **Reply:** field, type your reply and tap the arrow on its right. The field stays
   dimmed until the HeyPoint is collected.

6. **Read the conversation.** Tap **Show replies** to open the thread, tap **Reply** under any comment to answer
   it, and tap **Hide replies** to close it. You can delete your own replies. Both people can reply.

7. **Spot new replies.** A speech bubble on a pin (or a yellow dot on an inventory tile) means a reply is waiting.
   It goes away once you open the replies.

### Task 3: Manage your HeyPoint collection

**Steps**

1. **Open the inventory.** Tap the inventory shortcut on the home map. Collected HeyPoints show as tiles in a grid, each with its date.

2. **Search and filter.** Type in the search bar to look through messages and sender names. Use **From** to
   choose a friend, and the date filters (**Month** and **Year** in the app, **Date** in Figma) to narrow it down.

3. **View a saved HeyPoint.** Tap a tile to see the image, sender, message, and any replies. Use the back
   arrow to return.

4. **Delete from your inventory.** Tap the trash button, then confirm in the "Are you sure you want to delete this
   Heypoint?" popup. You return to the grid and the tile is gone. This removes it from your side only.

5. **Manage HeyPoints on the map.** On a HeyPoint's card from the map, the trash button (with the same
   confirmation) removes it and its pin disappears. For a HeyPoint _you sent_, **Edit** lets you change the text or photo until your friend collects it.

## 3. Limitations

**Backend and accounts**

- You need your own Supabase project and keys; there is no shared test server.
- Accounts are email and password only. There is no password reset, account deletion or sign-in with Apple or Google.
- Only **accepted friends** can send each other HeyPoints.

**HeyPoints and replies**

- There are **no push notifications**. Unread replies are announced live with a speech bubble attached to its Heypoint.
- Photos are shown at a fixed size and cropped to fit, and can't be opened full-screen or zoomed.

**Other**

- A **Dev** screen and a **Sign out** shortcut appear on the map in development builds only (`__DEV__`).
  They are temporary and are not part of the intended design.

## 4. Accessibility considerations and limitations

**Considerations**

- Buttons, links, switches and inputs are marked with accessibility roles, labels and states
  (for example "Send reply", "Cancel replying", "Open HeyPoint, new reply" on an inventory tile, and
  disabled states for the reply field and arrow).
- Text is high contrast (black on white and on bright cyan), and the secondary gray text uses a darker gray (`#666666`).
- Small icons and links that look small (for example the trash button and "Reply"/"Delete" links)
  have extra touch padding.

**Limitations**

- **The map is the main screen and is not screen-reader friendly.** Pins have no spoken labels or
  list alternative, so a screen-reader user can't find or open a HeyPoint from the map. The unread bubble on a pin is
  visual only (the inventory tile does announce "new reply").
- **The core mechanic requires physically walking to a location** within 30 m. There is no alternative way
  to collect a HeyPoint for people who can't walk to a pin or who have trouble using GPS.
- **Photos have no text descriptions.** Photos that people post have no alt text, and there is no field to add one.
  Text posts are readable, but photo-only HeyPoints are not described.

## 5. Project layout and checks

```text
src/app/          Screens and routes (Expo Router). The map is the home screen.
src/components/   Shared UI (cards, pins, reply thread, popups)
src/context/      Signed-in user and the HeyPoints store
src/hooks/        Hooks screens use (location, HeyPoints, replies)
src/lib/          Supabase client, src/lib/api/ (all Supabase calls), geo and map style
src/theme/        Colors, type and spacing tokens
supabase/         schema.sql and the numbered migrations
assets/           Map markers, SVGs and fonts
```

Before opening a pull request, run `npm run typecheck`. Keep passwords, API keys and signing files out of the
repository (`.env` is already git-ignored).
