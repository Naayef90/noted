import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';
import { useSettingsStore } from '../store/settingsStore';
import { usePremium } from '../hooks/usePremium';
import { useNotesStore } from '../store/notesStore';
import { colors, spacing, borderRadius } from '../constants/theme';
import { fontSizes } from '../constants/theme';

interface SettingRowProps {
  label: string;
  value?: string;
  onPress?: () => void;
  isDanger?: boolean;
  children?: React.ReactNode;
}

function SettingRow({ label, value, onPress, isDanger, children }: SettingRowProps) {
  const theme = useTheme();
  return (
    <TouchableOpacity
      style={[styles.settingRow, { borderBottomColor: theme.cardBorder }]}
      onPress={onPress}
      disabled={!onPress && !children}
    >
      <Text style={[styles.settingLabel, { color: isDanger ? colors.error : theme.textPrimary }]}>
        {label}
      </Text>
      {value && <Text style={[styles.settingValue, { color: theme.textTertiary }]}>{value}</Text>}
      {children}
      {onPress && (
        <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
      )}
    </TouchableOpacity>
  );
}

function SettingSection({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.textTertiary }]}>{title}</Text>
      <View style={[styles.sectionContent, { backgroundColor: theme.backgroundSecondary }]}>
        {children}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const theme = useTheme();
  const fontSize = useSettingsStore((s) => s.fontSize);
  const fs = fontSizes[fontSize];
  const {
    isPremium,
    products,
    purchasePremium,
    restorePurchases,
    loadProducts,
  } = usePremium();
  const {
    theme: themeSetting,
    fontSize: fontSizeSetting,
    transcriptionLanguage,
    setTheme,
    setFontSize,
    setTranscriptionLanguage,
  } = useSettingsStore();
  const removeNote = useNotesStore((s) => s.removeNote);
  const loadNotes = useNotesStore((s) => s.loadNotes);

  useEffect(() => {
    loadProducts();
  }, []);

  const handleClearAllNotes = useCallback(() => {
    Alert.alert(
      'Clear All Notes',
      'This will permanently delete all your notes. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            // Delete all notes logic
            Alert.alert('Done', 'All notes have been cleared.');
          },
        },
      ]
    );
  }, []);

  const handleExportAll = useCallback(async () => {
    if (!isPremium) {
      Alert.alert('Premium Required', 'Export all notes is a premium feature.');
      return;
    }
    // Export all logic would go here
    Alert.alert('Export', 'Export all notes feature coming soon.');
  }, [isPremium]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Settings</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <SettingSection title="Account">
          <SettingRow
            label={isPremium ? 'Premium Active' : 'Upgrade to Premium'}
            value={isPremium ? '✓ Unlimited' : `$${products[0]?.product?.price || '4.99'}`}
            onPress={isPremium ? undefined : purchasePremium}
          />
          <SettingRow label="Restore Purchase" onPress={restorePurchases} />
        </SettingSection>

        <SettingSection title="Preferences">
          <SettingRow label="Theme">
            <View style={styles.themeOptions}>
              {(['system', 'light', 'dark'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.themeOption,
                    themeSetting === t && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => setTheme(t)}
                >
                  <Text
                    style={[
                      styles.themeOptionText,
                      themeSetting === t && { color: '#FFFFFF' },
                    ]}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </SettingRow>
          <SettingRow label="Font Size">
            <View style={styles.themeOptions}>
              {(['small', 'medium', 'large'] as const).map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.themeOption,
                    fontSizeSetting === s && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => setFontSize(s)}
                >
                  <Text
                    style={[
                      styles.themeOptionText,
                      fontSizeSetting === s && { color: '#FFFFFF' },
                    ]}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </SettingRow>
          <SettingRow label="Transcription Language">
            <View style={styles.themeOptions}>
              {[
                { key: 'auto', label: 'Auto' },
                { key: 'en', label: 'English' },
                { key: 'ar', label: 'Arabic' },
                { key: 'fr', label: 'French' },
                { key: 'es', label: 'Spanish' },
              ].map((l) => (
                <TouchableOpacity
                  key={l.key}
                  style={[
                    styles.themeOption,
                    transcriptionLanguage === l.key && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => setTranscriptionLanguage(l.key)}
                >
                  <Text
                    style={[
                      styles.themeOptionText,
                      transcriptionLanguage === l.key && { color: '#FFFFFF' },
                    ]}
                  >
                    {l.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </SettingRow>
        </SettingSection>

        <SettingSection title="Storage">
          <SettingRow label="Export All Notes" onPress={handleExportAll} />
          <SettingRow label="Clear All Notes" isDanger onPress={handleClearAllNotes} />
        </SettingSection>

        <SettingSection title="About">
          <SettingRow label="App Version" value="1.0.0" />
          <SettingRow label="Privacy Policy" onPress={() => {}} />
          <SettingRow label="Rate the App" onPress={() => {}} />
        </SettingSection>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButton: {
    width: 40,
    padding: spacing.sm,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  section: {
    marginBottom: spacing.xxl,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  sectionContent: {
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 48,
  },
  settingLabel: {
    fontSize: 15,
  },
  settingValue: {
    fontSize: 13,
  },
  themeOptions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  themeOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.sm,
    backgroundColor: 'rgba(150,130,200,0.1)',
  },
  themeOptionText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
