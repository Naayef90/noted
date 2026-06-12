import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSettingsStore } from '../store/settingsStore';
import { colors, spacing, radius } from '../constants/theme';
import { useT } from '../utils/i18n';

export function AdBanner() {
  const isPremium = useSettingsStore((s) => s.isPremium);
  const t = useT();
  if (isPremium) return null;

  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <Text style={styles.label}>{t('ad')}</Text>
        <Text style={styles.text}>{t('sponsored')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  banner: {
    width: 320,
    height: 48,
    backgroundColor: colors.adBackground,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.adBorder,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  label: {
    fontSize: 10,
    fontFamily: 'Sora_700Bold',
    color: colors.accentPurple,
    letterSpacing: 0.5,
  },
  text: {
    fontSize: 11,
    fontFamily: 'Sora_400Regular',
    color: colors.textTertiary,
  },
});
