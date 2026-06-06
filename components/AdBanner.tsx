import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useSettingsStore } from '../store/settingsStore';

export function AdBanner() {
  const isPremium = useSettingsStore((s) => s.isPremium);

  if (isPremium) return null;

  // Banner ad placeholder - actual AdMob banner would be rendered here
  // In production, replace with:
  // <BannerAd
  //   unitId={Platform.select({
  //     android: process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID,
  //     ios: process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS,
  //   })}
  //   size={BannerAdSize.BANNER}
  // />

  return (
    <View style={styles.container}>
      <View style={styles.placeholder}>
        <View style={styles.adLabel} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  placeholder: {
    width: 320,
    height: 50,
    backgroundColor: 'rgba(200,185,240,0.2)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  adLabel: {
    width: 80,
    height: 12,
    backgroundColor: 'rgba(200,185,240,0.3)',
    borderRadius: 4,
  },
});
