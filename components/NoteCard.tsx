import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Note } from '../types';
import { GlassCard } from './GlassCard';
import { useTheme } from '../hooks/useTheme';
import { formatNoteDate } from '../utils/formatDate';
import { spacing, noteCardWidth, noteCardMinHeight, fontSizes, colors } from '../constants/theme';
import { useSettingsStore } from '../store/settingsStore';
import { useT } from '../utils/i18n';

interface NoteCardProps {
  note: Note;
  onPress: () => void;
  onPlayPause: () => void;
  isPlaying: boolean;
  onLongPress?: () => void;
  index?: number;
}

export function NoteCard({ note, onPress, onPlayPause, isPlaying, onLongPress, index = 0 }: NoteCardProps) {
  const theme = useTheme();
  const fontSize = useSettingsStore((s) => s.fontSize);
  const fs = fontSizes[fontSize];
  const t = useT();
  const isPinned = note.is_pinned === 1;

  const durationStr = `${Math.floor(note.duration_seconds / 60)}:${(note.duration_seconds % 60).toString().padStart(2, '0')}`;

  // Note: spec's swipe-left/right card actions conflict with the horizontal list
  // scroll gesture, so pin/delete live in the long-press menu instead.
  return (
    <Animated.View
      entering={FadeIn.delay(index * 50).duration(300)}
      style={styles.animatedWrapper}
    >
        <TouchableOpacity
          onPress={onPress}
          onLongPress={onLongPress}
          activeOpacity={0.85}
          style={styles.wrapper}
        >
          <GlassCard isPinned={isPinned} style={styles.card}>
            <View style={styles.inner}>
              {isPinned && (
                <View style={styles.pinBadge}>
                  <Ionicons name="pin" size={10} color={colors.accentPurple} />
                </View>
              )}

              <Text
                style={[styles.title, { color: theme.textPrimary, fontSize: fs.title, fontFamily: 'Sora_700Bold' }]}
                numberOfLines={2}
              >
                {note.title || t('untitled')}
              </Text>

              <Text style={[styles.date, { color: theme.textTertiary, fontSize: fs.caption, fontFamily: 'Sora_400Regular' }]}>
                {formatNoteDate(note.created_at)}
              </Text>

              <Text
                style={[styles.preview, { color: theme.textSecondary, fontSize: fs.base, fontFamily: 'Sora_400Regular' }]}
                numberOfLines={2}
              >
                {note.transcript || t('noTranscriptYet')}
              </Text>

              <View style={styles.footer}>
                <TouchableOpacity
                  onPress={onPlayPause}
                  style={[styles.playButton, { backgroundColor: theme.isDark ? 'rgba(232,98,26,0.15)' : 'rgba(232,98,26,0.1)' }]}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name={isPlaying ? 'pause' : 'play'} size={16} color={colors.primary} />
                </TouchableOpacity>
                <Text style={[styles.duration, { color: theme.textTertiary, fontSize: fs.caption, fontFamily: 'Sora_400Regular' }]}>
                  {durationStr}
                </Text>
              </View>
            </View>
          </GlassCard>
        </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  animatedWrapper: {
    marginRight: spacing.md,
  },
  wrapper: {
    width: noteCardWidth,
  },
  card: {
    minHeight: noteCardMinHeight,
  },
  inner: {
    padding: spacing.lg,
    flex: 1,
  },
  pinBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(180,155,240,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    marginBottom: spacing.xs,
    paddingRight: spacing.xl,
    lineHeight: 24,
  },
  date: {
    marginBottom: spacing.sm,
    opacity: 0.8,
  },
  preview: {
    lineHeight: 20,
    flex: 1,
    opacity: 0.85,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  playButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  duration: {},
});
