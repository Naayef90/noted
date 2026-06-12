import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const colors = {
  // Brand
  primary: '#E8621A',
  primaryLight: '#FF9F6B',
  primaryGradient: ['#FFB347', '#E8521A'] as [string, string],

  // Light mode backgrounds
  backgroundLight: '#FDF6FF',
  backgroundSecondaryLight: '#F0F4FF',

  // Glassmorphism cards (light)
  cardLight: 'rgba(255,255,255,0.55)',
  cardBorderLight: 'rgba(200,185,240,0.45)',
  cardPinnedLight: 'rgba(237,230,255,0.55)',
  cardPinnedBorderLight: 'rgba(180,155,240,0.5)',

  // Dark mode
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
  recordStopGradient: ['#FF6B8A', '#C94FA0'] as [string, string],
  recordSubtitle: '#6A5A90',

  // FAB
  fabGradient: ['#A78BDB', '#7C5CBF'] as [string, string],
  fabShadow: 'rgba(140,110,200,0.35)',

  // Search bar
  searchBackground: 'rgba(255,255,255,0.65)',
  searchBorder: 'rgba(200,185,240,0.4)',

  // AdMob bar
  adBackground: 'rgba(240,236,252,0.7)',
  adBorder: 'rgba(180,160,230,0.4)',

  // Status
  success: '#34C759',
  error: '#FF3B30',
  warning: '#FF9500',

  // Legacy aliases kept for compat
  recordBg: '#0F0820',
  recordAccent: '#FF6B8A',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  card: 20,
  button: 14,
  fab: 30,
  modal: 24,
  widget: 28,
  icon: 26,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};

// Legacy alias
export const borderRadius = radius;

export const fontSizes = {
  small: { base: 12, title: 16, heading: 20, body: 13, caption: 10 },
  medium: { base: 14, title: 18, heading: 22, body: 15, caption: 12 },
  large: { base: 16, title: 20, heading: 24, body: 17, caption: 14 },
};

export const noteCardWidth = SCREEN_WIDTH * 0.75;
export const noteCardMinHeight = 200;

export { SCREEN_WIDTH, SCREEN_HEIGHT };
