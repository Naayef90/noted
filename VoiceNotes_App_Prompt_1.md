

## Project Overview

Build a cross-platform mobile app (Android & iOS) called **VoiceNotes** using **React Native + Expo**. Users record voice memos from a widget or inside the app, the app auto-transcribes them on-device using **whisper.rn** (fully offline, free), and stores them as editable notes with the original audio attached.

Free tier: max 15 notes + Google AdMob banner.
Paid tier: one-time in-app purchase → unlimited notes + no ads permanently.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo (SDK 51+) |
| Navigation | Expo Router (file-based routing) |
| Audio Recording & Playback | expo-av |
| On-Device Transcription | whisper.rn (base model, ~75MB, fully offline) |
| Local Storage | expo-sqlite (structured data) + expo-file-system (audio files) |
| Ads | react-native-google-mobile-ads (AdMob banner) |
| In-App Purchase | react-native-purchases (RevenueCat) |
| Widgets | react-native-android-widget (Android) + WidgetKit native module (iOS) |
| Sharing / Export | expo-sharing + expo-mail-composer + expo-print |
| Notifications | expo-notifications |
| State Management | Zustand |
| Animations | react-native-reanimated |
| Styling | StyleSheet only — no external UI library |

---

## App Structure

```
app/
  _layout.tsx          → Root layout: loads fonts, initializes AdMob & RevenueCat
  index.tsx            → Main Notes Screen
  record.tsx           → Full-screen Recording Screen
  note/[id].tsx        → Note Detail / Edit Screen
  settings.tsx         → Settings Screen
```

---

## Screen Specifications

### 1. Main Notes Screen (`index.tsx`)

- Top bar: app name/logo left, Settings icon right
- Search bar below top bar — filters notes in real time by transcript text
- Notes in **horizontal FlatList** — each note is a glassmorphism card:
  - Auto-generated title (first 5–6 words of transcript)
  - Date & time (format: "Jun 3, 2026 · 2:45 PM")
  - Transcript preview (2 lines)
  - Inline play/pause audio button
  - Long-press → Delete and Pin options
- Pinned notes appear first with a pin icon
- Two sections: "Pinned" and "Recent" (section labels above each group)
- FAB (large mic button) at bottom center → opens Recording Screen
- AdMob banner fixed at very bottom (free users only)
- If free user hits 15-note limit → show upgrade modal instead of allowing recording

**Empty state:** friendly illustration + "Tap the mic to record your first note"

---

### 2. Recording Screen (`record.tsx`)

- Full screen, dark background (even in light mode — always dark)
- Large animated waveform while recording
- MM:SS timer
- Stop button (large, center) → stops + triggers transcription
- Cancel button → discards recording
- While transcribing: spinner + "Transcribing…" text
- On completion → auto-navigate to Note Detail with new note pre-loaded

---

### 3. Note Detail / Edit Screen (`note/[id].tsx`)

- Editable title field at top
- Audio player bar: play/pause, scrubber, duration
- Editable transcript text area (multiline, scrollable)
- Timestamp: "Recorded Jun 3, 2026 · 2:45 PM"
- Bottom toolbar:
  - Save
  - Share (share sheet: WhatsApp, email, copy text, export as PDF)
  - Delete (confirmation dialog)
  - Reminder (expo-notifications local notification)

---

### 4. Settings Screen (`settings.tsx`)

- **Account:** Upgrade to Premium (one-time price label) via RevenueCat, Restore Purchase
- **Preferences:** Dark / Light / System theme, transcription language (English, Arabic, French, Spanish, Auto-detect), font size (Small / Medium / Large)
- **Storage:** Export all notes as zip (premium), Clear all notes (confirmation)
- **About:** App version, Privacy policy link, Rate the app link

---

## Data Model (SQLite)

```sql
CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  title TEXT,
  transcript TEXT,
  audio_path TEXT,
  duration_seconds INTEGER,
  created_at INTEGER,
  updated_at INTEGER,
  is_pinned INTEGER DEFAULT 0,
  reminder_at INTEGER
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
```

Settings keys: `theme`, `font_size`, `transcription_language`, `is_premium`, `note_count`

---

## Core Features

### On-Device Transcription (whisper.rn)
- Use the **base** Whisper model (~75MB) — no API calls, fully offline
- First launch: one-time model download screen with progress bar
- Store model in `FileSystem.documentDirectory`
- Check if model file exists before downloading again (never re-download)
- Transcription runs after recording stops, before saving
- Pass language code from settings to whisper.rn

### Audio Recording (expo-av)
- Format: `.m4a`
- Save to: `FileSystem.documentDirectory + 'audio/' + noteId + '.m4a'`
- Always save to DocumentDirectory — never cache (OS clears cache)

### Free vs Premium

| Feature | Free | Premium |
|---|---|---|
| Notes | Max 15 | Unlimited |
| Ads | AdMob banner | No ads |
| Folders | ✗ | ✓ |
| Export all as zip | ✗ | ✓ |
| Cloud backup (future) | ✗ | ✓ |

- Premium state stored in RevenueCat AND local SQLite settings
- Check premium status on app launch and after every purchase

### In-App Purchase (RevenueCat)
- Type: Non-consumable one-time purchase
- Product ID: `voicenotes_premium_lifetime`
- On success: update SQLite, hide ads, remove note limit

### AdMob
- Banner at bottom of Main Notes Screen
- Conditionally rendered only when `is_premium === false`
- IDs from `.env`

### Export & Sharing (per note)
- Share as text (clipboard or share sheet)
- Share audio (`.m4a` via expo-sharing)
- Share as PDF (expo-print: title + date + transcript)
- Export all (premium): zip all audio + text files → expo-sharing

### Reminders
- One-time local notification per note (expo-notifications)
- Tapping notification deep links to that note
- Request permissions on first use

### Additional Features
- **Search:** real-time filter across all transcripts
- **Auto-title:** first 5–6 words of transcript become the note title
- **Folders / Tags:** premium feature for organizing notes
- **Combine notes:** merge two recordings into one note
- **Timestamp scrubbing:** tap a word in transcript → jumps to that moment in audio
- **Dark / Light / System theme**
- **Font size setting** (Small / Medium / Large)
- **Note card colors:** color-code individual notes

---

## Widgets

### Overview
Both widgets deep-link into the app on tap. They are branded with the VoiceNotes identity (warm orange gradient background, white document + waveform icon, mic badge).

### Android Widget (react-native-android-widget)
Two widget sizes supported:

**2×2 Widget — two tap zones:**
- **Top zone:** shows app name "VOICENOTES", today's note count, and label "Tap to view →" — tapping opens the Main Notes Screen
- **Bottom zone:** mic icon + "Tap to Record" label — tapping deep-links directly into the Recording Screen

**1×1 Widget:**
- Full surface is a single tap target
- Shows "VN" monogram at top, large mic icon center, "record" label at bottom
- Tapping opens the Recording Screen directly

### iOS Widget (WidgetKit native module — requires bare workflow)
- Same two sizes: 2×2 and 1×1
- Same behavior: top zone → notes, bottom zone / full surface → record
- Use `widgetURL` and deep link scheme `voicenotes://record` for the record action
- Use `widgetURL` scheme `voicenotes://home` for the notes action

### Deep Link Scheme
```
voicenotes://home     → opens Main Notes Screen
voicenotes://record   → opens Recording Screen directly
voicenotes://note/:id → opens a specific Note Detail screen
```

Configure deep links in `app.json` under the `scheme` field.

---

## UI & Design

### Overall Aesthetic
**Soft & friendly** — light, rounded, approachable. Think warm pastels, generous spacing, and smooth curves. Nothing sharp or clinical.

### Color Palette

```ts
// constants/theme.ts

export const colors = {
  // Brand
  primary: '#E8621A',        // main orange — buttons, FAB, accents
  primaryLight: '#FF9F6B',   // lighter orange — gradients, highlights
  primaryGradient: ['#FFB347', '#E8521A'], // used on FAB, widgets, icon

  // Backgrounds (light mode)
  backgroundLight: '#FDF6FF',
  backgroundSecondaryLight: '#F0F4FF',
  cardLight: 'rgba(255,255,255,0.55)',         // glassmorphism card fill
  cardBorderLight: 'rgba(200,185,240,0.45)',   // glassmorphism card border

  // Backgrounds (dark mode)
  backgroundDark: '#0F0F0F',
  backgroundSecondaryDark: '#1A1A1A',
  cardDark: 'rgba(255,255,255,0.07)',
  cardBorderDark: 'rgba(255,255,255,0.12)',

  // Text
  textPrimary: '#3D2D6B',     // deep purple — headings (light mode)
  textSecondary: '#8878AA',   // muted purple — body (light mode)
  textTertiary: '#B0A3CC',    // hints, dates (light mode)

  // Accent
  accentPurple: '#7C6FA0',
  accentPurpleLight: '#A78BDB',

  // Recording screen (always dark)
  recordBg: '#0F0820',
  recordAccent: '#FF6B8A',    // red-pink stop button
};
```

### Typography

```ts
// Use Expo Google Fonts
Display / titles: 'Sora_700Bold'
Body / UI:        'Sora_400Regular'
Monospace:        system default (for timestamps only)
```

Font sizes scale with user's font size setting:
- Small: base 12px
- Medium: base 14px (default)
- Large: base 16px

### Note Cards (glassmorphism)
```ts
{
  width: '75%' of screen width,
  minHeight: 200,
  background: 'rgba(255,255,255,0.45)',   // light mode
  borderWidth: 1,
  borderColor: 'rgba(200,185,240,0.45)',
  borderRadius: 20,
  backdropFilter: 'blur(12px)',           // use @react-native-community/blur
  // Pinned cards:
  background: 'rgba(237,230,255,0.55)',
  borderColor: 'rgba(180,155,240,0.5)',
}
```

Swipe left on card → reveals Delete button
Swipe right on card → reveals Pin button

### Recording Screen (always dark regardless of theme)
```ts
background: '#0F0820'   (deep dark purple)
waveform bars: 'rgba(160,130,240,0.7)'
timer text: '#E8DCFF'
stop button: linear gradient #FF6B8A → #C94FA0
```

### FAB (Floating Action Button)
```ts
background: linear gradient ['#A78BDB', '#7C5CBF']
size: 60px circle
icon: mic, white
shadow: rgba(140,110,200,0.35)
```

### Animations (react-native-reanimated)
- Card entry: fade + slide up (staggered, 50ms delay per card)
- FAB press: scale down to 0.92 on press
- Recording waveform: each bar animates height with staggered timing
- Upgrade modal: slide up from bottom + fade in backdrop

---

## App Icon & Widget Visual Identity

### Icon Design — "Wave Note" (Concept A)

**Concept:** A white document with a sound waveform cutting across the middle, representing voice becoming a note. A mic badge sits in the bottom-right corner.

**Icon spec:**
- Background: warm orange gradient `#FFB347` → `#E8521A` (top-left to bottom-right)
- Foreground: white/off-white document shape with rounded corners (rx 9)
- Two faint text-line placeholders at top and bottom of document (opacity 0.2)
- Center band: sound waveform in orange `#E8521A` — vertical bars of varying heights (tallest in center, shorter at edges), flanked by horizontal connector lines
- Bottom-right: solid orange circle badge with white mic icon inside
- Corner radius of icon: 25px (1024px base), scales proportionally

**Sizes to export:**
- 1024×1024 (App Store / Play Store)
- 180×180 (iOS home screen)
- 120×120 (iOS spotlight)
- 48×48 (Android notification)

### Widget Visual Identity

Both widgets share the same orange gradient background as the icon, with the waveform motif, to ensure instant brand recognition on the home screen.

**2×2 Widget layout:**

```
┌─────────────────────────────┐
│ VOICENOTES          ≋≋≋≋≋≋  │  ← top zone (tap → Main Notes Screen)
│ 8    notes today            │
│ Tap to view →               │
├─────────────────────────────┤
│  🎙  Tap to                 │  ← bottom zone (tap → Recording Screen)
│      Record                 │
└─────────────────────────────┘
```

- Top zone: dark semi-transparent card (rgba 0,0,0,0.14), app name, note count, "Tap to view →"
- Bottom zone: darker semi-transparent card (rgba 0,0,0,0.25), mic circle icon + "Tap to Record" text (bold, white)
- Both zones have 16px border radius and subtle white border (0.5px, 15% opacity)

**1×1 Widget layout:**
- Full surface = single tap target → opens Recording Screen
- "VN" monogram top center (8px, bold, 65% white opacity)
- Dark circle (18% white opacity) center with white mic icon inside
- "record" label bottom center (8px, bold, 80% white opacity)

---

## Folder Structure

```
/app
  _layout.tsx
  index.tsx
  record.tsx
  note/[id].tsx
  settings.tsx

/components
  NoteCard.tsx
  AudioPlayer.tsx
  RecordButton.tsx
  SearchBar.tsx
  UpgradeModal.tsx
  AdBanner.tsx
  WaveformAnimation.tsx
  GlassCard.tsx

/hooks
  useNotes.ts
  useWhisper.ts
  useAudio.ts
  usePremium.ts
  useTheme.ts

/store
  notesStore.ts
  settingsStore.ts

/db
  database.ts

/constants
  theme.ts        ← all colors, typography, spacing
  config.ts       ← FREE_NOTE_LIMIT = 15, PRODUCT_ID, deep link scheme

/utils
  formatDate.ts
  fileHelpers.ts
  exportHelpers.ts
  autoTitle.ts    ← extracts first 5-6 words from transcript

/widgets
  android/        ← react-native-android-widget files
  ios/            ← WidgetKit extension files

/assets
  fonts/
  images/
    icon.png
    empty-state.png

.env
app.json
```

---

## Environment Variables (`.env`)

```
EXPO_PUBLIC_ADMOB_BANNER_ANDROID=ca-app-pub-XXXXXXXX/XXXXXXXX
EXPO_PUBLIC_ADMOB_BANNER_IOS=ca-app-pub-XXXXXXXX/XXXXXXXX
EXPO_PUBLIC_REVENUECAT_ANDROID=your_revenuecat_android_key
EXPO_PUBLIC_REVENUECAT_IOS=your_revenuecat_ios_key
```

---

## app.json Config

```json
{
  "expo": {
    "name": "VoiceNotes",
    "slug": "voicenotes",
    "scheme": "voicenotes",
    "icon": "./assets/images/icon.png",
    "plugins": [
      "expo-router",
      "expo-av",
      "expo-sqlite",
      "expo-file-system",
      "expo-notifications",
      "expo-sharing",
      "expo-print",
      ["react-native-google-mobile-ads", {
        "androidAppId": "ca-app-pub-XXXXXXXX~XXXXXXXXXX",
        "iosAppId": "ca-app-pub-XXXXXXXX~XXXXXXXXXX"
      }],
      "react-native-purchases"
    ]
  }
}
```

---

## Non-Negotiable Rules

1. All transcription is **on-device only** — no audio ever leaves the device
2. All data is **local only** — no backend, no user accounts, no cloud sync (cloud backup is a future premium feature)
3. Free tier hard limit: **15 notes** — enforce in `notesStore.ts` before saving, show upgrade modal
4. AdMob banner **only renders** when `is_premium === false`
5. Audio files go in **DocumentDirectory only** — never cache
6. Whisper model download is **one-time** — always check if file exists first
7. Recording screen is **always dark** regardless of theme setting
8. Widget tap zones must use correct **deep link schemes** (`voicenotes://home` and `voicenotes://record`)
9. Never use an external UI component library — all UI is hand-built with StyleSheet

---

## Build Order (MVP First)

Build strictly in this order:

1. SQLite setup + data model (`database.ts`)
2. Audio recording with expo-av
3. Whisper model download screen + transcription flow
4. Main Notes Screen — horizontal glassmorphism cards, search, FAB
5. Note Detail / Edit Screen
6. Delete, Pin, Edit functionality
7. Theme system — light/dark/system (`theme.ts`, `useTheme.ts`)
8. AdMob banner (conditional on premium status)
9. RevenueCat one-time purchase + free tier 15-note limit
10. Share / Export per note (text, audio, PDF)
11. Settings screen
12. Reminders (expo-notifications)
13. Home screen widgets — Android first (2×2 and 1×1), then iOS
14. Export all notes as zip (premium only)
15. Folders / tags (premium only)
16. Timestamp word-tap scrubbing
