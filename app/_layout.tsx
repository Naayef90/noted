import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useSettingsStore } from '../store/settingsStore';
import { useTheme } from '../hooks/useTheme';
import { colors, spacing } from '../constants/theme';
import { ensureAudioDir } from '../utils/fileHelpers';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { loadSettings, theme: themeSetting } = useSettingsStore();
  const theme = useTheme();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function init() {
      await loadSettings();
      await ensureAudioDir();

      // Initialize RevenueCat
      try {
        const Purchases = require('react-native-purchases').default;
        const { Platform } = require('react-native');
        const apiKey = Platform.select({
          android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID,
          ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS,
        });
        if (apiKey) {
          Purchases.configure({ apiKey });
        }
      } catch (e) {
        console.error('RevenueCat init failed:', e);
      }

      setIsReady(true);
      SplashScreen.hideAsync();
    }
    init();
  }, []);

  if (!isReady) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen
          name="record"
          options={{
            animation: 'slide_from_bottom',
            presentation: 'fullScreenModal',
          }}
        />
        <Stack.Screen name="note/[id]" />
        <Stack.Screen name="settings" />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
