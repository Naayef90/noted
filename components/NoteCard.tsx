import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Note } from '../types';
import { GlassCard } from './GlassCard';
import { useTheme } from '../hooks/useTheme';
import { formatNoteDate } from '../utils/formatDate';
import { spacing, noteCardWidth, noteCardMinHeight } from '../constants/theme';
import { useSettingsStore } from '../store/settingsStore';
import { fontSizes } from '../constants/theme';

interface NoteCardProps {
  note: Note;
  onPress: () => void;
  onPlayPause: () => void;
  isPlaying: boolean;
  onLongPress?: () => void;
}

export function NoteCard({ note, onPress, onPlayPause, isPlaying, onLongPress }: NoteCardProps) {
  const theme = useTheme();
  const fontSize = useSettingsStore((s) => s.fontSize);
  const fs = fontSizes[fontSize];

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.8}
      style={styles.wrapper}
    >
      <GlassCard isPinned={note.is_pinned === 1} style={styles.card}>
        {note.is_pinned === 1 && (
          <Ionicons
            name="pin"
            size={14}
            color={theme.accentPurple}
            style={styles.pinIcon}
          />
        )}
        <Text
          style={[styles.title, { color: theme.textPrimary, fontSize: fs.title }]}
          numberOfLines={1}
        >
          {note.title || 'Untitled'}
        </Text>
        <Text style={[styles.date, { color: theme.textTertiary, fontSize: fs.caption }]}>
          {formatNoteDate(note.created_at)}
        </Text>
        <Text
          style={[styles.preview, { color: theme.textSecondary, fontSize: fs.body }]}
          numberOfLines={2}
        >
          {note.transcript || 'No transcript'}
        </Text>
        <View style={styles.footer}>
          <TouchableOpacity onPress={onPlayPause} style={styles.playButton}>
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={18}
              color={theme.primary}
            />
          </TouchableOpacity>
          <Text style={[styles.duration, { color: theme.textTertiary, fontSize: fs.caption }]}>
            {Math.floor(note.duration_seconds / 60)}:
            {(note.duration_seconds % 60).toString().padStart(2, '0')}
          </Text>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: noteCardWidth,
    marginRight: spacing.md,
  },
  card: {
    minHeight: noteCardMinHeight,
  },
  pinIcon: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
  },
  title: {
    fontWeight: '700',
    marginBottom: spacing.xs,
    paddingRight: spacing.xl,
  },
  date: {
    marginBottom: spacing.sm,
  },
  preview: {
    lineHeight: 20,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  playButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(232,98,26,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  duration: {},
});
