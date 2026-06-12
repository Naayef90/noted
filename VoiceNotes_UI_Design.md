# VoiceNotes — UI Design Reference
> Paste this file into Claude Code at the start of your session.
> It contains the full approved UI design including screen layouts, color tokens, component specs, and embedded SVG visuals for the icon and widgets.

---

## 1. Overall Aesthetic

**Vibe:** Soft & friendly — light, rounded, approachable. Warm pastels, generous spacing, smooth curves. Nothing sharp or clinical.

**Card style:** Glassmorphism — frosted white glass with subtle borders and backdrop blur.

**Recording screen exception:** Always dark regardless of theme. Immersive and focused.

---

## 2. Color Palette

```ts
// constants/theme.ts

export const colors = {
  // Brand gradient (icon, FAB, widgets)
  primaryGradient: ['#FFB347', '#E8521A'],
  primary: '#E8621A',
  primaryLight: '#FF9F6B',

  // Light mode backgrounds
  backgroundLight: '#FDF6FF',
  backgroundSecondaryLight: '#F0F4FF',

  // Glassmorphism cards (light mode)
  cardLight: 'rgba(255,255,255,0.55)',
  cardBorderLight: 'rgba(200,185,240,0.45)',
  cardPinnedLight: 'rgba(237,230,255,0.55)',
  cardPinnedBorderLight: 'rgba(180,155,240,0.5)',

  // Dark mode backgrounds
  backgroundDark: '#0F0F0F',
  backgroundSecondaryDark: '#1A1A1A',
  cardDark: 'rgba(255,255,255,0.07)',
  cardBorderDark: 'rgba(255,255,255,0.12)',

  // Text (light mode)
  textPrimary: '#3D2D6B',
  textSecondary: '#8878AA',
  textTertiary: '#B0A3CC',

  // Accent purples
  accentPurple: '#7C6FA0',
  accentPurpleLight: '#A78BDB',

  // Recording screen (always dark)
  recordBackground: '#0F0820',
  recordWaveform: 'rgba(160,130,240,0.7)',
  recordTimer: '#E8DCFF',
  recordStopGradient: ['#FF6B8A', '#C94FA0'],
  recordSubtitle: '#6A5A90',

  // FAB
  fabGradient: ['#A78BDB', '#7C5CBF'],
  fabShadow: 'rgba(140,110,200,0.35)',

  // Search bar
  searchBackground: 'rgba(255,255,255,0.65)',
  searchBorder: 'rgba(200,185,240,0.4)',

  // AdMob bar
  adBackground: 'rgba(240,236,252,0.7)',
  adBorder: 'rgba(180,160,230,0.4)',
};
```

---

## 3. Typography

```ts
// Use Expo Google Fonts
// Primary font: Sora

Display / headings:  Sora_700Bold
Body / UI labels:    Sora_400Regular

// Font size scale (respects user setting in Settings)
fontSizes: {
  small:  { base: 12, title: 16, heading: 20 },
  medium: { base: 14, title: 18, heading: 22 },  // default
  large:  { base: 16, title: 20, heading: 24 },
}
```

---

## 4. Spacing & Radius

```ts
spacing: {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
},
radius: {
  card: 20,
  button: 14,
  fab: 30,       // full circle
  modal: 24,
  widget: 28,
  icon: 26,      // app icon corner radius (proportional)
},
```

---

## 5. Screen Layouts

### Main Notes Screen

```
┌─────────────────────────────────┐
│  VoiceNotes            ⚙️       │  ← top bar
├─────────────────────────────────┤
│  🔍 Search your notes…          │  ← search bar (glass)
├─────────────────────────────────┤
│  📌 PINNED                      │  ← section label
│  ┌──────────────┐ ┌──────────── │
│  │ Meeting with │ │ Grocery lis │  ← glassmorphism cards
│  │ Ahmed        │ │ t reminder  │     horizontal scroll
│  │ Jun 5 · 10am │ │ Jun 4 · 8pm │
│  │          ▶   │ │         ▶   │
│  └──────────────┘ └──────────── │
│  ─────────────────────────────  │  ← divider
│  🕒 RECENT                      │
│  ┌──────────────┐ ┌──────────── │
│  │ Call doctor  │ │ App idea fo │
│  │ appointment  │ │ r later     │
│  └──────────────┘ └──────────── │
├─────────────────────────────────┤
│              🎙️                 │  ← FAB (purple gradient)
│          Tap to record          │
├─────────────────────────────────┤
│  [Ad] Sponsored · Remove with…  │  ← AdMob (free users only)
└─────────────────────────────────┘
```

### Recording Screen (always dark)

```
┌─────────────────────────────────┐
│  9:41                  100%     │
│                                 │
│         Recording…              │
│    Speak clearly into mic       │
│                                 │
│  ▁▃▅▇▅▃▇▅▃▁▃▅▇▅▃▁▃▅           │  ← animated waveform
│                                 │
│           0:32                  │  ← timer
│         ● Live                  │
│                                 │
│      ✕         ⏹               │  ← cancel / stop
└─────────────────────────────────┘
```

### Note Detail Screen

```
┌─────────────────────────────────┐
│  ← Notes                  ⋯    │
│                                 │
│  Meeting with Ahmed about Q3    │  ← editable title
│  Recorded Jun 5, 2026 · 10:22   │
│                                 │
│  ┌─────────────────────────┐   │
│  │ ▶  ████░░░░░░  0:18/0:47│   │  ← audio player (glass)
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │ Discuss the Q3 budget   │   │  ← editable transcript (glass)
│  │ proposal and follow up… │   │
│  │                         │   │
│  │ ✏️ Tap to edit          │   │
│  └─────────────────────────┘   │
│                                 │
│  [🔔 Remind] [↗ Share] [📤 Export] [🗑 Delete] │
└─────────────────────────────────┘
```

---

## 6. Glassmorphism Card Component Spec

```ts
// NoteCard styles
{
  width: screenWidth * 0.75,
  minHeight: 200,
  borderRadius: 20,
  backgroundColor: 'rgba(255,255,255,0.45)',   // light mode
  borderWidth: 1,
  borderColor: 'rgba(200,185,240,0.45)',
  // Use @react-native-community/blur for BlurView backdrop
  blurType: 'light',
  blurAmount: 12,

  // Pinned variant
  backgroundColor: 'rgba(237,230,255,0.55)',
  borderColor: 'rgba(180,155,240,0.5)',

  // Shadow
  shadowColor: 'rgba(180,160,220,0.12)',
  shadowOffset: { width: 0, height: 2 },
  shadowRadius: 16,
  elevation: 4,
}
```

Swipe left → Delete button revealed
Swipe right → Pin button revealed

---

## 7. FAB Spec

```ts
{
  width: 60,
  height: 60,
  borderRadius: 30,
  background: LinearGradient(['#A78BDB', '#7C5CBF'], top-left → bottom-right),
  shadowColor: 'rgba(140,110,200,0.35)',
  shadowOffset: { width: 0, height: 4 },
  shadowRadius: 18,
  // Press animation: scale to 0.92 using react-native-reanimated
}
```

---

## 8. Animations

```ts
// All via react-native-reanimated

// Card entry (staggered)
each card: FadeIn + SlideInUp, 50ms delay per card index

// FAB press
withSpring(scale, 0.92) on press, withSpring(scale, 1.0) on release

// Recording waveform
each bar: withRepeat(withSequence(
  withTiming(fullHeight, { duration: 400 }),
  withTiming(minHeight, { duration: 400 })
), staggered by 80ms per bar index)

// Upgrade modal
SlideInDown + FadeIn backdrop overlay

// Recording stop button
pulse ring: withRepeat(withTiming(scale 1.2, opacity 0)), infinite
```

---

## 9. App Icon — "Wave Note"

**Concept:** A white document with a sound waveform cutting across the middle. A mic badge sits bottom-right. Represents "voice becomes a note."

**Export sizes:** 1024×1024 · 180×180 · 120×120 · 48×48

```svg
<svg width="120" height="120" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="iconBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFB347"/>
      <stop offset="100%" stop-color="#E8521A"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="120" height="120" rx="26" fill="url(#iconBg)"/>

  <!-- Document -->
  <rect x="22" y="14" width="56" height="72" rx="9" fill="rgba(255,255,255,0.95)"/>

  <!-- Text line placeholders -->
  <rect x="31" y="24" width="38" height="3.5" rx="1.75" fill="rgba(220,90,30,0.2)"/>
  <rect x="31" y="32" width="28" height="3.5" rx="1.75" fill="rgba(220,90,30,0.2)"/>
  <rect x="31" y="73" width="34" height="3.5" rx="1.75" fill="rgba(220,90,30,0.2)"/>
  <rect x="31" y="80" width="22" height="3.5" rx="1.75" fill="rgba(220,90,30,0.15)"/>

  <!-- Waveform (center band) -->
  <line x1="28" y1="56" x2="33" y2="56" stroke="#E8521A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="36" y1="48" x2="36" y2="64" stroke="#E8521A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="40" y1="51" x2="40" y2="61" stroke="#E8521A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="44" y1="49" x2="44" y2="63" stroke="#E8521A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="48" y1="53" x2="48" y2="59" stroke="#E8521A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="52" y1="49" x2="52" y2="63" stroke="#E8521A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="56" y1="51" x2="56" y2="61" stroke="#E8521A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="60" y1="48" x2="60" y2="64" stroke="#E8521A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="64" y1="51" x2="64" y2="61" stroke="#E8521A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="67" y1="56" x2="72" y2="56" stroke="#E8521A" stroke-width="2.5" stroke-linecap="round"/>

  <!-- Mic badge (bottom-right) -->
  <circle cx="82" cy="84" r="18" fill="#E8521A"/>
  <path d="M82 78 Q78.5 78 78.5 81.5 L78.5 86.5 Q78.5 90 82 90 Q85.5 90 85.5 86.5 L85.5 81.5 Q85.5 78 82 78Z" fill="white"/>
  <path d="M77 88 Q77 93 82 94 Q87 93 87 88" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"/>
  <line x1="82" y1="94" x2="82" y2="97" stroke="white" stroke-width="2" stroke-linecap="round"/>
  <line x1="78" y1="97" x2="86" y2="97" stroke="white" stroke-width="2" stroke-linecap="round"/>
</svg>
```

---

## 10. Widgets

### 2×2 Widget

Two tap zones. Both use the orange gradient background matching the app icon.

**Top zone** → tapping opens Main Notes Screen (`voicenotes://home`)
**Bottom zone** → tapping opens Recording Screen (`voicenotes://record`)

```svg
<svg width="156" height="156" viewBox="0 0 156 156" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="wBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFB347"/>
      <stop offset="100%" stop-color="#E8521A"/>
    </linearGradient>
    <linearGradient id="topZone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(0,0,0,0.14)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.08)"/>
    </linearGradient>
    <linearGradient id="botZone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(0,0,0,0.22)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.30)"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="156" height="156" rx="28" fill="url(#wBg)"/>
  <rect width="156" height="156" rx="28" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>

  <!-- TOP ZONE: tap to view notes -->
  <rect x="14" y="12" width="128" height="62" rx="16" fill="url(#topZone)"/>
  <rect x="14" y="12" width="128" height="62" rx="16" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="0.5"/>
  <text x="26" y="32" font-family="Helvetica Neue" font-size="11" font-weight="700" fill="rgba(255,255,255,0.6)" letter-spacing="0.5">VOICENOTES</text>
  <text x="26" y="58" font-family="Helvetica Neue" font-size="30" font-weight="200" fill="white">8</text>
  <text x="60" y="50" font-family="Helvetica Neue" font-size="11" fill="rgba(255,255,255,0.55)">notes today</text>
  <text x="60" y="65" font-family="Helvetica Neue" font-size="11" font-weight="600" fill="rgba(255,255,255,0.85)">Tap to view →</text>

  <!-- Divider -->
  <line x1="1" y1="82" x2="155" y2="82" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>

  <!-- BOTTOM ZONE: tap to record -->
  <rect x="14" y="86" width="128" height="58" rx="16" fill="url(#botZone)"/>
  <rect x="14" y="86" width="128" height="58" rx="16" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="0.5"/>

  <!-- Mic icon -->
  <circle cx="50" cy="115" r="16" fill="rgba(255,255,255,0.18)"/>
  <path d="M50 107.5 Q46 107.5 46 111.5 L46 116.5 Q46 120.5 50 120.5 Q54 120.5 54 116.5 L54 111.5 Q54 107.5 50 107.5Z" fill="white"/>
  <path d="M44 118.5 Q44 124 50 125 Q56 124 56 118.5" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round"/>
  <line x1="50" y1="125" x2="50" y2="128" stroke="white" stroke-width="2.2" stroke-linecap="round"/>
  <line x1="46" y1="128" x2="54" y2="128" stroke="white" stroke-width="2.2" stroke-linecap="round"/>

  <!-- Record label -->
  <text x="74" y="111" font-family="Helvetica Neue" font-size="14" font-weight="600" fill="white">Tap to</text>
  <text x="74" y="128" font-family="Helvetica Neue" font-size="14" font-weight="600" fill="white">Record</text>
</svg>
```

---

### 1×1 Widget

Full surface = single tap target → opens Recording Screen (`voicenotes://record`)

```svg
<svg width="72" height="72" viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="w1Bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFB347"/>
      <stop offset="100%" stop-color="#E8521A"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="72" height="72" rx="16" fill="url(#w1Bg)"/>
  <rect width="72" height="72" rx="16" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>

  <!-- VN monogram -->
  <text x="36" y="13" font-family="Helvetica Neue" font-size="8" font-weight="700"
        fill="rgba(255,255,255,0.65)" text-anchor="middle" letter-spacing="1">VN</text>

  <!-- Mic circle -->
  <circle cx="36" cy="36" r="18" fill="rgba(0,0,0,0.18)"/>
  <circle cx="36" cy="36" r="18" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>

  <!-- Mic icon -->
  <path d="M36 28 Q32.5 28 32.5 31.5 L32.5 36.5 Q32.5 40 36 40 Q39.5 40 39.5 36.5 L39.5 31.5 Q39.5 28 36 28Z" fill="white"/>
  <path d="M30.5 38.5 Q30.5 44 36 45 Q41.5 44 41.5 38.5" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"/>
  <line x1="36" y1="45" x2="36" y2="48" stroke="white" stroke-width="2" stroke-linecap="round"/>
  <line x1="32" y1="48" x2="40" y2="48" stroke="white" stroke-width="2" stroke-linecap="round"/>

  <!-- Record label -->
  <text x="36" y="63" font-family="Helvetica Neue" font-size="8" font-weight="600"
        fill="rgba(255,255,255,0.8)" text-anchor="middle">record</text>
</svg>
```

---

## 11. Deep Link Scheme

```
voicenotes://home       → Main Notes Screen
voicenotes://record     → Recording Screen (start immediately)
voicenotes://note/:id   → Specific Note Detail Screen
```

Configure in `app.json`:
```json
{
  "expo": {
    "scheme": "voicenotes"
  }
}
```

---

## 12. Component Checklist

| Component | Notes |
|---|---|
| `GlassCard.tsx` | Reusable glassmorphism wrapper — use for note cards, audio player, transcript area |
| `NoteCard.tsx` | Uses GlassCard, swipe gestures via react-native-gesture-handler |
| `AudioPlayer.tsx` | Glass card with play/pause + scrubber |
| `WaveformAnimation.tsx` | Animated bars using react-native-reanimated |
| `RecordButton.tsx` | FAB with purple gradient + press scale animation |
| `SearchBar.tsx` | Glass style, real-time filter |
| `AdBanner.tsx` | Renders only when is_premium === false |
| `UpgradeModal.tsx` | Slide-up modal with orange gradient CTA button |

