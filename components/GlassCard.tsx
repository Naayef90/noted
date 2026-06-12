import React from 'react';
import { View, StyleSheet, ViewStyle, Platform } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { useTheme } from '../hooks/useTheme';
import { radius } from '../constants/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  isPinned?: boolean;
}

export function GlassCard({ children, style, isPinned }: GlassCardProps) {
  const theme = useTheme();

  const bgColor = isPinned
    ? (theme.isDark ? 'rgba(140,100,220,0.15)' : 'rgba(237,230,255,0.55)')
    : (theme.isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.55)');

  const borderColor = isPinned
    ? (theme.isDark ? 'rgba(180,155,240,0.3)' : 'rgba(180,155,240,0.5)')
    : theme.cardBorder;

  if (Platform.OS === 'android') {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: bgColor, borderColor },
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <BlurView
      style={[styles.card, { borderColor }, style]}
      blurType={theme.isDark ? 'dark' : 'light'}
      blurAmount={12}
      reducedTransparencyFallbackColor={bgColor}
    >
      <View style={[StyleSheet.absoluteFill, { backgroundColor: bgColor, borderRadius: radius.card }]} />
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: 'rgba(180,160,220,0.18)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 4,
  },
});
