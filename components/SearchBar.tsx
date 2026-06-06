import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { spacing, borderRadius } from '../constants/theme';
import { useSettingsStore } from '../store/settingsStore';
import { fontSizes } from '../constants/theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChangeText, placeholder = 'Search notes...' }: SearchBarProps) {
  const theme = useTheme();
  const fontSize = useSettingsStore((s) => s.fontSize);
  const fs = fontSizes[fontSize];

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundSecondary }]}>
      <Ionicons name="search" size={18} color={theme.textTertiary} style={styles.icon} />
      <TextInput
        style={[styles.input, { color: theme.textPrimary, fontSize: fs.body }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textTertiary}
      />
      {value.length > 0 && (
        <Ionicons
          name="close-circle"
          size={18}
          color={theme.textTertiary}
          onPress={() => onChangeText('')}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: 44,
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
