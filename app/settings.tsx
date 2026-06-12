import React, { useEffect, useCallback, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { refreshWidgets } from '../widget/refreshWidgets';
import { useTheme } from '../hooks/useTheme';
import { useSettingsStore } from '../store/settingsStore';
import { usePremium } from '../hooks/usePremium';
import { useNotesStore } from '../store/notesStore';
import { colors, spacing, borderRadius } from '../constants/theme';
import { fontSizes } from '../constants/theme';
import { exportAllNotesAsZip } from '../utils/exportHelpers';
import { useT, APP_LANGUAGES } from '../utils/i18n';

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

const LANGUAGES = [
  { key: 'auto', label: 'Auto-detect', greeting: 'Ready to listen', sub: 'Your language will be detected automatically' },
  { key: 'en', label: 'English', greeting: 'Hello!', sub: 'Your next recordings will be transcribed in English' },
  { key: 'ar', label: 'العربية', greeting: '!أهلاً وسهلاً', sub: 'سيتم تفريغ تسجيلاتك القادمة باللغة العربية' },
  { key: 'fr', label: 'Français', greeting: 'Bonjour !', sub: 'Vos prochains enregistrements seront transcrits en français' },
  { key: 'es', label: 'Español', greeting: '¡Hola!', sub: 'Tus próximas grabaciones se transcribirán en español' },
];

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
    appLanguage,
    setTheme,
    setFontSize,
    setTranscriptionLanguage,
    setAppLanguage,
  } = useSettingsStore();
  const t = useT();
  const { clearAllNotes, notes, loadNotes } = useNotesStore();
  const [langTransition, setLangTransition] = useState<typeof LANGUAGES[number] | null>(null);
  const langTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadProducts();
    return () => {
      if (langTimerRef.current) clearTimeout(langTimerRef.current);
    };
  }, []);

  const handleLanguageChange = useCallback(async (lang: typeof LANGUAGES[number]) => {
    await setTranscriptionLanguage(lang.key);
    refreshWidgets();

    setLangTransition(lang);
    if (langTimerRef.current) clearTimeout(langTimerRef.current);
    langTimerRef.current = setTimeout(() => setLangTransition(null), 2000);
  }, [setTranscriptionLanguage]);

  const handleClearAllNotes = useCallback(() => {
    Alert.alert(
      t('clearAllNotes'),
      t('clearAllBody'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('deleteAll'),
          style: 'destructive',
          onPress: async () => {
            await clearAllNotes();
            Alert.alert(t('done'), t('allCleared'));
          },
        },
      ],
      { cancelable: true }
    );
  }, [clearAllNotes, t]);

  const handleExportAll = useCallback(async () => {
    if (!isPremium) {
      Alert.alert(t('premiumRequired'), t('upgradeToExport'));
      return;
    }
    try {
      await exportAllNotesAsZip(notes);
    } catch (e) {
      Alert.alert(t('exportFailed'), t('exportFailedBody'));
    }
  }, [isPremium, notes, t]);

  const handlePrivacyPolicy = useCallback(() => {
    Linking.openURL('https://www.freeprivacypolicy.com/live/voicenotes-privacy');
  }, []);

  const handleRateApp = useCallback(() => {
    const url = Platform.select({
      ios: 'itms-apps://itunes.apple.com/app/id0000000000?action=write-review',
      android: 'market://details?id=com.fastnote.voicenotes',
    });
    if (url) Linking.openURL(url).catch(() => {
      Alert.alert(t('storeOpenFailed'), t('rateManually'));
    });
  }, [t]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>{t('settings')}</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <SettingSection title={t('account')}>
          <SettingRow
            label={isPremium ? t('premiumActive') : t('upgradeToPremium')}
            value={isPremium ? t('unlimited') : `$${products[0]?.product?.price || '4.99'}`}
            onPress={isPremium ? undefined : purchasePremium}
          />
          <SettingRow label={t('restorePurchase')} onPress={restorePurchases} />
        </SettingSection>

        <SettingSection title={t('preferences')}>
          <SettingRow label={t('themeLabel')}>
            <View style={styles.themeOptions}>
              {(['system', 'light', 'dark'] as const).map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.themeOption,
                    themeSetting === opt && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => setTheme(opt)}
                >
                  <Text
                    style={[
                      styles.themeOptionText,
                      themeSetting === opt && { color: '#FFFFFF' },
                    ]}
                  >
                    {t(opt)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </SettingRow>
          <SettingRow label={t('fontSizeLabel')}>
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
                    {t(s)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </SettingRow>
          <View style={[styles.languageRow, { borderBottomColor: theme.cardBorder }]}>
            <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>
              {t('appLanguage')}
            </Text>
            <View style={styles.languageOptions}>
              {APP_LANGUAGES.map((l) => (
                <TouchableOpacity
                  key={l.key}
                  style={[
                    styles.themeOption,
                    appLanguage === l.key && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => setAppLanguage(l.key)}
                >
                  <Text
                    style={[
                      styles.themeOptionText,
                      appLanguage === l.key && { color: '#FFFFFF' },
                    ]}
                  >
                    {l.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={[styles.languageRow, { borderBottomColor: theme.cardBorder }]}>
            <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>
              {t('transcriptionLanguageLabel')}
            </Text>
            <View style={styles.languageOptions}>
              {LANGUAGES.map((l) => (
                <TouchableOpacity
                  key={l.key}
                  style={[
                    styles.themeOption,
                    transcriptionLanguage === l.key && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => handleLanguageChange(l)}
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
            <Text style={[styles.languageHint, { color: theme.textTertiary }]}>
              {t('languageHint')}
            </Text>
          </View>
        </SettingSection>

        <SettingSection title={t('storage')}>
          <SettingRow label={t('exportAllNotes')} onPress={handleExportAll} />
          <SettingRow label={t('clearAllNotes')} isDanger onPress={handleClearAllNotes} />
        </SettingSection>

        <SettingSection title={t('about')}>
          <SettingRow label={t('appVersion')} value="1.0.0" />
          <SettingRow label={t('privacyPolicy')} onPress={handlePrivacyPolicy} />
          <SettingRow label={t('rateApp')} onPress={handleRateApp} />
        </SettingSection>
      </ScrollView>

      {/* Language-change transition overlay */}
      {langTransition && (
        <Animated.View
          entering={FadeIn.duration(250)}
          exiting={FadeOut.duration(350)}
          style={[styles.langOverlay, { backgroundColor: theme.background }]}
        >
          <View style={[styles.langOverlayIcon, { backgroundColor: theme.isDark ? 'rgba(232,98,26,0.15)' : 'rgba(232,98,26,0.1)' }]}>
            <Ionicons name="language" size={36} color={colors.primary} />
          </View>
          <Text style={[styles.langOverlayGreeting, { color: theme.textPrimary }]}>
            {langTransition.greeting}
          </Text>
          <Text style={[styles.langOverlaySub, { color: theme.textSecondary }]}>
            {langTransition.sub}
          </Text>
          <View style={styles.langOverlayCheckRow}>
            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            <Text style={[styles.langOverlayApplied, { color: theme.textTertiary }]}>
              {t('changesApplied')}
            </Text>
          </View>
        </Animated.View>
      )}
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
  languageRow: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  languageOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  languageHint: {
    fontSize: 11,
    lineHeight: 16,
    opacity: 0.85,
  },
  langOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: spacing.md,
    zIndex: 100,
  },
  langOverlayIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  langOverlayGreeting: {
    fontSize: 28,
    fontFamily: 'Sora_700Bold',
    textAlign: 'center',
  },
  langOverlaySub: {
    fontSize: 14,
    fontFamily: 'Sora_400Regular',
    textAlign: 'center',
    lineHeight: 21,
  },
  langOverlayCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.lg,
  },
  langOverlayApplied: {
    fontSize: 12,
    fontFamily: 'Sora_400Regular',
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
