import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const colors = {
  primary: '#E8621A',
  primaryLight: '#FF9F6B',
  primaryGradient: ['#FFB347', '#E8521A'] as [string, string],

  backgroundLight: '#FDF6FF',
  backgroundSecondaryLight: '#F0F4FF',
  cardLight: 'rgba(255,255,255,0.55)',
  cardBorderLight: 'rgba(200,185,240,0.45)',

  backgroundDark: '#0F0F0F',
  backgroundSecondaryDark: '#1A1A1A',
  cardDark: 'rgba(255,255,255,0.07)',
  cardBorderDark: 'rgba(255,255,255,0.12)',

  textPrimary: '#3D2D6B',
  textSecondary: '#8878AA',
  textTertiary: '#B0A3CC',

  accentPurple: '#7C6FA0',
  accentPurpleLight: '#A78BDB',

  recordBg: '#0F0820',
  recordAccent: '#FF6B8A',

  success: '#34C759',
  error: '#FF3B30',
  warning: '#FF9500',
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

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};

export const fontSizes = {
  small: {
    base: 12,
    title: 18,
    body: 14,
    caption: 10,
  },
  medium: {
    base: 14,
    title: 20,
    body: 16,
    caption: 12,
  },
  large: {
    base: 16,
    title: 24,
    body: 18,
    caption: 14,
  },
};

export const noteCardWidth = SCREEN_WIDTH * 0.75;
export const noteCardMinHeight = 200;

export { SCREEN_WIDTH, SCREEN_HEIGHT };
