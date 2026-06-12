import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius } from '../constants/theme';
import { usePremium } from '../hooks/usePremium';
import { useT, TranslationKey } from '../utils/i18n';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface UpgradeModalProps {
  visible: boolean;
  onClose: () => void;
}

const FEATURE_KEYS: TranslationKey[] = [
  'featUnlimited',
  'featNoAds',
  'featExportZip',
  'featLifetime',
];

export function UpgradeModal({ visible, onClose }: UpgradeModalProps) {
  const { purchasePremium, isLoading } = usePremium();
  const t = useT();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={22} color={colors.textTertiary} />
          </TouchableOpacity>

          {/* Icon */}
          <LinearGradient
            colors={colors.primaryGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconCircle}
          >
            <Ionicons name="star" size={30} color="#FFF" />
          </LinearGradient>

          <Text style={styles.title}>{t('upgradeToPremium')}</Text>
          <Text style={styles.subtitle}>{t('upgradeSubtitle')}</Text>

          <View style={styles.featureList}>
            {FEATURE_KEYS.map((f) => (
              <View key={f} style={styles.featureRow}>
                <View style={styles.checkCircle}>
                  <Ionicons name="checkmark" size={12} color="#FFF" />
                </View>
                <Text style={styles.featureText}>{t(f)}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            onPress={purchasePremium}
            disabled={isLoading}
            activeOpacity={0.85}
            style={styles.ctaWrapper}
          >
            <LinearGradient
              colors={colors.primaryGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.cta, isLoading && styles.ctaDisabled]}
            >
              <Text style={styles.ctaText}>{isLoading ? t('loading') : t('upgradeNow')}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.restoreBtn} onPress={() => {}}>
            <Text style={styles.restoreText}>{t('restorePurchase')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: radius.modal,
    borderTopRightRadius: radius.modal,
    padding: spacing.xxl,
    paddingBottom: spacing.xxxl + 16,
    minHeight: SCREEN_HEIGHT * 0.58,
    alignItems: 'center',
  },
  closeBtn: {
    alignSelf: 'flex-end',
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Sora_700Bold',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Sora_400Regular',
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: spacing.xxl,
  },
  featureList: {
    width: '100%',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 14,
    fontFamily: 'Sora_400Regular',
    color: colors.textPrimary,
  },
  ctaWrapper: {
    width: '100%',
    borderRadius: radius.button,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  cta: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  ctaDisabled: {
    opacity: 0.6,
  },
  ctaText: {
    fontSize: 16,
    fontFamily: 'Sora_700Bold',
    color: '#FFFFFF',
  },
  restoreBtn: {
    paddingVertical: spacing.sm,
  },
  restoreText: {
    fontSize: 13,
    fontFamily: 'Sora_400Regular',
    color: colors.textTertiary,
  },
});
