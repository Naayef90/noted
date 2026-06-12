import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { spacing, radius, fontSizes, colors } from '../constants/theme';
import { useSettingsStore } from '../store/settingsStore';
import { useT } from '../utils/i18n';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChangeText, placeholder }: SearchBarProps) {
  const theme = useTheme();
  const fontSize = useSettingsStore((s) => s.fontSize);
  const fs = fontSizes[fontSize];
  const t = useT();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.isDark ? 'rgba(255,255,255,0.08)' : colors.searchBackground,
          borderColor: theme.isDark ? 'rgba(255,255,255,0.12)' : colors.searchBorder,
        },
      ]}
    >
      <Ionicons name="search" size={17} color={theme.textTertiary} style={styles.icon} />
      <TextInput
        style={[styles.input, { color: theme.textPrimary, fontSize: fs.base, fontFamily: 'Sora_400Regular' }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? t('searchPlaceholder')}
        placeholderTextColor={theme.textTertiary}
        returnKeyType="search"
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={() => onChangeText('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="close-circle" size={17} color={theme.textTertiary} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.button,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    height: 46,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    height: '100%',
  },
});
