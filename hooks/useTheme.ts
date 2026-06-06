import { useColorScheme } from 'react-native';
import { useSettingsStore } from '../store/settingsStore';
import { colors } from '../constants/theme';

export function useTheme() {
  const systemColorScheme = useColorScheme();
  const { theme: themeSetting } = useSettingsStore();

  const isDark =
    themeSetting === 'system'
      ? systemColorScheme === 'dark'
      : themeSetting === 'dark';

  const themeColors = {
    background: isDark ? colors.backgroundDark : colors.backgroundLight,
    backgroundSecondary: isDark ? colors.backgroundSecondaryDark : colors.backgroundSecondaryLight,
    card: isDark ? colors.cardDark : colors.cardLight,
    cardBorder: isDark ? colors.cardBorderDark : colors.cardBorderLight,
    textPrimary: isDark ? '#F5F0FF' : colors.textPrimary,
    textSecondary: isDark ? '#BBACD6' : colors.textSecondary,
    textTertiary: isDark ? '#8878AA' : colors.textTertiary,
    primary: colors.primary,
    primaryLight: colors.primaryLight,
    accentPurple: colors.accentPurple,
    accentPurpleLight: colors.accentPurpleLight,
    isDark,
  };

  return themeColors;
}
