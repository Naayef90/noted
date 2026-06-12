import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts, Sora_400Regular, Sora_600SemiBold, Sora_700Bold } from '@expo-google-fonts/sora';
import { useSettingsStore } from '../store/settingsStore';
import { useTheme } from '../hooks/useTheme';
import { ensureAudioDir } from '../utils/fileHelpers';
import { refreshWidgets } from '../widget/refreshWidgets';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { loadSettings } = useSettingsStore();
  const theme = useTheme();
  const [isReady, setIsReady] = useState(false);

  const [fontsLoaded] = useFonts({ Sora_400Regular, Sora_600SemiBold, Sora_700Bold });

  useEffect(() => {
    async function init() {
      await loadSettings();
      await ensureAudioDir();
      refreshWidgets();

      try {
        const Purchases = require('react-native-purchases').default;
        const apiKey = Platform.select({
          android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID,
          ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS,
        });
        // Real RevenueCat keys are prefixed goog_/appl_ — skip placeholders from .env
        const isValidKey = !!apiKey && /^(goog_|appl_)/.test(apiKey);
        if (isValidKey) Purchases.configure({ apiKey });
      } catch (e) {
        // RevenueCat optional
      }

      setIsReady(true);
    }
    init();
  }, []);

  useEffect(() => {
    if (isReady && fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [isReady, fontsLoaded]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
          options={{ animation: 'slide_from_bottom', presentation: 'fullScreenModal' }}
        />
        <Stack.Screen name="note/[id]" />
        <Stack.Screen name="settings" />
      </Stack>
    </GestureHandlerRootView>
  );
}
